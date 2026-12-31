"use client";

import { useEffect, useRef } from "react";
import { LANGUAGE_SWITCHER_ENABLED } from "@/data/site-settings";
import { useLanguage } from "@/context/language-context";

/**
 * Translates every reader-facing text on the page (headlines, summaries,
 * article bodies, dates, labels, alt/placeholder text) into the selected
 * language through /api/translate.
 *
 * It keeps working when React re-renders: if a text node is set back to
 * English (or new content loads), the change is detected and translated again.
 * Translations are cached per browser, so revisiting a page is instant.
 */

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "OPTION", "CODE", "PRE"]);
const TRANSLATABLE_ATTRIBUTES = ["placeholder", "aria-label", "title", "alt"] as const;
const BATCH_SIZE = 25;
const BATCH_CHAR_LIMIT = 3_500;
const CONCURRENCY = 3;
const STORAGE_KEY = "sn-translations-v1";
const MAX_STORED = 5_000;

type Lang = "hi" | "te";

/** Month names, so dates like "16 Dec 2026" are always shown in the reader's language. */
const MONTHS: Record<Lang, string[]> = {
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  te: ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"],
};
const MONTH_PATTERN =
  /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b(?=\s*\d)|(?<=\d\s)(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b/g;
const MONTH_INDEX = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function localizeMonths(text: string, language: Lang) {
  return text.replace(MONTH_PATTERN, (match) => MONTHS[language][MONTH_INDEX.indexOf(match.slice(0, 3).toLowerCase())] ?? match);
}
type Target = { source: string; write: (translation: string) => void };

/** Text worth translating: has letters (not just numbers, symbols or codes like "POND40"). */
const SCRIPT: Record<Lang, RegExp> = { hi: /[\u0900-\u097F]/, te: /[\u0C00-\u0C7F]/ };

function needsTranslation(text: string, language?: Lang) {
  const value = text.trim();
  if (!value || !/\p{L}{2,}/u.test(value)) return false;
  // Already in the reader's language (e.g. menu labels React rendered from the copy tables).
  if (language && SCRIPT[language].test(value) && !/[A-Za-z]{3,}/.test(value)) return false;
  if (/^[A-Z0-9-]{3,}$/.test(value)) return false;
  return true;
}

function loadStoredCache(): Map<string, string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return new Map(JSON.parse(raw) as Array<[string, string]>);
  } catch {
    /* storage unavailable or corrupt: start empty */
  }
  return new Map();
}

function saveStoredCache(cache: Map<string, string>) {
  try {
    const entries = [...cache.entries()].slice(-MAX_STORED);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* quota exceeded or storage unavailable: keep the in-memory cache only */
  }
}

async function requestTranslations(language: Lang, texts: string[], attempt = 0): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ language, texts }),
    });
    const payload = (await response.json().catch(() => null)) as { translations?: string[] } | null;
    if (response.ok && payload?.translations?.length === texts.length) {
      texts.forEach((text, index) => result.set(text, payload.translations![index]));
      return result;
    }
    if (response.status === 429 || response.status >= 500) throw new Error(`status ${response.status}`);
    // Malformed request (400): splitting won't help.
    return result;
  } catch {
    if (attempt >= 2) return result;
    // Retry; split large batches so one bad item cannot block the rest.
    await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
    if (texts.length > 1) {
      const middle = Math.ceil(texts.length / 2);
      const [first, second] = await Promise.all([
        requestTranslations(language, texts.slice(0, middle), attempt + 1),
        requestTranslations(language, texts.slice(middle), attempt + 1),
      ]);
      return new Map([...first, ...second]);
    }
    return requestTranslations(language, texts, attempt + 1);
  }
}

export function LanguageContentTranslator() {
  const { language } = useLanguage();
  /** English source of each text node / attribute we have touched. */
  const textSources = useRef(new WeakMap<Text, string>());
  const attributeSources = useRef(new WeakMap<Element, Map<string, string>>());
  /** Last value we wrote, so our own writes are not mistaken for new content. */
  const written = useRef(new WeakMap<Text, string>());
  const writtenAttributes = useRef(new WeakMap<Element, Map<string, string>>());
  const touchedTexts = useRef(new Set<Text>());
  const touchedElements = useRef(new Set<Element>());
  const cache = useRef<Map<string, string> | null>(null);
  const inFlight = useRef(new Map<string, Promise<void>>());

  /*
   * Background preparation: while the reader is on a page, the other languages
   * are fetched quietly into the browser cache, so switching language is instant.
   */
  useEffect(() => {
    if (!LANGUAGE_SWITCHER_ENABLED) return; // No language menu, so nothing to prepare.
    if (!cache.current) cache.current = loadStoredCache();
    const store = cache.current;
    let cancelled = false;
    const root = document.querySelector(".site");
    if (!root) return;
    const others = (["hi", "te"] as Lang[]).filter((other) => other !== language);

    const englishTexts = () => {
      const texts = new Set<string>();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node as Text;
          const parent = text.parentElement;
          if (!parent || SKIP.has(parent.tagName) || parent.closest("[data-no-translate],[contenteditable='true']")) continue;
          const current = text.nodeValue || "";
          const english = current === written.current.get(text) ? textSources.current.get(text) ?? current : current;
          if (needsTranslation(english) && !SCRIPT.hi.test(english) && !SCRIPT.te.test(english)) texts.add(english.trim());
        } else {
          const element = node as Element;
          if (SKIP.has(element.tagName) || element.closest("[data-no-translate]")) continue;
          for (const name of TRANSLATABLE_ATTRIBUTES) {
            const value = attributeSources.current.get(element)?.get(name) ?? element.getAttribute(name);
            if (value && needsTranslation(value) && !SCRIPT.hi.test(value) && !SCRIPT.te.test(value)) texts.add(value.trim());
          }
        }
      }
      return [...texts];
    };

    const prefetch = async () => {
      const texts = englishTexts();
      for (const other of others) {
        if (cancelled) return;
        const missing = texts.filter((text) => !store.has(`${other}:${text}`) && !inFlight.current.has(`${other}:${text}`));
        const batches: string[][] = [];
        for (const text of missing) {
          const last = batches.at(-1);
          const length = last?.reduce((total, item) => total + item.length, 0) || 0;
          if (!last || last.length >= BATCH_SIZE || length + text.length > BATCH_CHAR_LIMIT) batches.push([text]);
          else last.push(text);
        }
        const queue = [...batches];
        const worker = async () => {
          while (queue.length && !cancelled) {
            const batch = queue.shift()!;
            let done!: () => void;
            const promise = new Promise<void>((resolve) => (done = resolve));
            batch.forEach((text) => inFlight.current.set(`${other}:${text}`, promise));
            const translations = await requestTranslations(other, batch);
            for (const [text, translation] of translations) store.set(`${other}:${text}`, translation);
            batch.forEach((text) => inFlight.current.delete(`${other}:${text}`));
            done();
            saveStoredCache(store);
          }
        };
        await Promise.all(Array.from({ length: Math.min(2, queue.length) }, worker));
      }
    };

    // Start once the page has settled, and again when new content appears.
    let timer = window.setTimeout(() => void prefetch(), 1_200);
    const observer = new MutationObserver((changes) => {
      if (!changes.some((change) => change.type === "childList" && change.addedNodes.length)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void prefetch(), 1_500);
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      cancelled = true;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [language]);

  useEffect(() => {
    if (!cache.current) cache.current = loadStoredCache();
    const store = cache.current;
    let active = true;

    // Restore English everywhere we changed something.
    for (const text of touchedTexts.current) {
      if (!text.isConnected) {
        touchedTexts.current.delete(text);
        continue;
      }
      const source = textSources.current.get(text);
      // Only undo our own translation; if React has rendered new text since, keep React's.
      if (source != null && text.nodeValue === written.current.get(text) && text.nodeValue !== source) {
        written.current.set(text, source);
        text.nodeValue = source;
      }
    }
    for (const element of touchedElements.current) {
      if (!element.isConnected) {
        touchedElements.current.delete(element);
        continue;
      }
      const ours = writtenAttributes.current.get(element);
      for (const [name, value] of attributeSources.current.get(element) || []) {
        if (ours?.get(name) === element.getAttribute(name)) element.setAttribute(name, value);
      }
    }
    if (language !== "hi" && language !== "te") return;
    const lang: Lang = language;

    const root = document.querySelector(".site");
    if (!root) return;

    const isTranslatable = (element: Element | null) =>
      Boolean(element && !SKIP.has(element.tagName) && !element.closest("[data-no-translate],[contenteditable='true']"));
    const key = (text: string) => `${lang}:${text}`;

    const textTarget = (node: Text): Target | null => {
      if (!isTranslatable(node.parentElement)) return null;
      const current = node.nodeValue || "";
      const lastWritten = written.current.get(node);
      // A value we did not write is fresh English content (first render or a React re-render).
      if (current !== lastWritten || !textSources.current.has(node)) {
        if (current === lastWritten) return null;
        textSources.current.set(node, current);
      }
      const source = textSources.current.get(node) || current;
      if (!needsTranslation(source, lang)) return null;
      touchedTexts.current.add(node);
      // Keep the original leading/trailing whitespace around the translation.
      const lead = source.match(/^\s*/)?.[0] || "";
      const trail = source.match(/\s*$/)?.[0] || "";
      return {
        source: source.trim(),
        write: (translation) => {
          if (!node.isConnected || !active) return;
          const value = `${lead}${localizeMonths(translation, lang)}${trail}`;
          written.current.set(node, value);
          if (node.nodeValue !== value) node.nodeValue = value;
        },
      };
    };

    const attributeTargets = (element: Element): Target[] => {
      if (!isTranslatable(element)) return [];
      const targets: Target[] = [];
      for (const name of TRANSLATABLE_ATTRIBUTES) {
        const current = element.getAttribute(name);
        if (!current?.trim()) continue;
        let sources = attributeSources.current.get(element);
        if (!sources) attributeSources.current.set(element, (sources = new Map()));
        const ours = writtenAttributes.current.get(element)?.get(name);
        if (!sources.has(name) || (current !== ours && current !== sources.get(name))) sources.set(name, current);
        const source = sources.get(name)!;
        if (!needsTranslation(source, lang)) continue;
        touchedElements.current.add(element);
        targets.push({
          source: source.trim(),
          write: (translation) => {
            const value = localizeMonths(translation, lang);
            if (!active || !element.isConnected) return;
            let ours = writtenAttributes.current.get(element);
            if (!ours) writtenAttributes.current.set(element, (ours = new Map()));
            ours.set(name, value);
            if (element.getAttribute(name) !== value) element.setAttribute(name, value);
          },
        });
      }
      return targets;
    };

    const collect = (scope: Node): Target[] => {
      if (scope.nodeType === Node.TEXT_NODE) {
        const target = textTarget(scope as Text);
        return target ? [target] : [];
      }
      if (scope.nodeType !== Node.ELEMENT_NODE) return [];
      const targets: Target[] = [...attributeTargets(scope as Element)];
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeType === Node.ELEMENT_NODE) targets.push(...attributeTargets(node as Element));
        else {
          const target = textTarget(node as Text);
          if (target) targets.push(target);
        }
      }
      return targets;
    };

    // Anything that could not be translated yet is retried with growing delays.
    const RETRY_DELAYS = [2_000, 5_000, 10_000, 20_000, 40_000, 60_000];
    const retryTimers = new Set<number>();
    const scheduleRetry = (targets: Target[], attempt: number) => {
      if (!active || attempt >= RETRY_DELAYS.length) return;
      const timer = window.setTimeout(() => {
        retryTimers.delete(timer);
        void translate(targets, attempt + 1);
      }, RETRY_DELAYS[attempt]);
      retryTimers.add(timer);
    };

    const translate = async (targets: Target[], attempt = 0): Promise<void> => {
      const grouped = new Map<string, Target[]>();
      for (const target of targets) grouped.set(target.source, [...(grouped.get(target.source) || []), target]);

      // Apply everything already known straight away.
      for (const [source, list] of grouped) {
        const known = store.get(key(source));
        if (known) list.forEach((target) => target.write(known));
      }

      const missing = [...grouped.keys()].filter((text) => !store.has(key(text)) && !inFlight.current.has(key(text)));
      const batches: string[][] = [];
      for (const text of missing) {
        const last = batches.at(-1);
        const length = last?.reduce((total, item) => total + item.length, 0) || 0;
        if (!last || last.length >= BATCH_SIZE || length + text.length > BATCH_CHAR_LIMIT) batches.push([text]);
        else last.push(text);
      }

      const runBatch = async (texts: string[]) => {
        const translations = await requestTranslations(lang, texts);
        for (const [text, translation] of translations) {
          store.set(key(text), translation);
          grouped.get(text)?.forEach((target) => target.write(translation));
        }
        saveStoredCache(store);
      };
      const queue = batches.map((texts) => () => runBatch(texts));
      const pending = batches.map((texts) => {
        let resolve!: () => void;
        const promise = new Promise<void>((r) => (resolve = r));
        texts.forEach((text) => inFlight.current.set(key(text), promise));
        return { texts, resolve };
      });
      const worker = async () => {
        while (queue.length && active) {
          const index = batches.length - queue.length;
          const job = queue.shift()!;
          await job();
          pending[index].texts.forEach((text) => inFlight.current.delete(key(text)));
          pending[index].resolve();
        }
      };
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
      pending.forEach(({ texts, resolve }) => {
        texts.forEach((text) => inFlight.current.delete(key(text)));
        resolve();
      });

      const failed = [...grouped.entries()]
        .filter(([source]) => !store.has(key(source)) && !inFlight.current.has(key(source)))
        .flatMap(([, list]) => list);
      if (failed.length) scheduleRetry(failed, attempt);

      // Texts that another run was already fetching: apply once that finishes.
      for (const [source, list] of grouped) {
        if (store.has(key(source))) continue;
        const waiting = inFlight.current.get(key(source));
        if (waiting) void waiting.then(() => {
          const translation = store.get(key(source));
          if (translation) list.forEach((target) => target.write(translation));
          else scheduleRetry(list, attempt);
        });
      }
    };

    // Changes made by React (re-renders, new data, route changes) are collected and translated.
    let queued = new Set<Node>();
    let flushTimer = 0;
    const flush = () => {
      flushTimer = 0;
      const nodes = [...queued].filter((node) => node.isConnected);
      queued = new Set();
      if (nodes.length) void translate(nodes.flatMap(collect));
    };
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "childList") change.addedNodes.forEach((node) => queued.add(node));
        else if (change.type === "characterData") {
          const node = change.target as Text;
          if (node.nodeValue !== written.current.get(node)) queued.add(node);
        } else if (change.type === "attributes" && change.target instanceof Element) {
          queued.add(change.target);
        }
      }
      if (queued.size && !flushTimer) flushTimer = window.setTimeout(flush, 60);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRIBUTES],
    });

    // Known translations are written immediately; only unknown text waits for the network.
    void translate(collect(root));
    return () => {
      active = false;
      observer.disconnect();
      window.clearTimeout(flushTimer);
      retryTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [language]);

  return null;
}
