import { promises as fs } from "node:fs";
import path from "node:path";
import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

type Lang = "hi" | "te";
type TranslateBody = { language?: Lang; texts?: string[] };

const MAX_TEXTS = 40;
const MAX_CHARS = 8_000;
/** Requests per visitor per hour. Cached texts cost nothing, so this only limits new text. */
const HOURLY_LIMIT = 600;
/** Server-wide cache: every text is translated once and then reused for all readers. */
const CACHE_LIMIT = 20_000;
const globalCache = globalThis as typeof globalThis & { __snTranslationCache?: Map<string, string> };
const cache = (globalCache.__snTranslationCache ??= new Map<string, string>());

/*
 * The cache is also saved to disk so translations survive server restarts.
 * If the disk is read-only (some serverless hosts) it simply stays in memory.
 */
const CACHE_FILE = path.join(process.cwd(), ".cache", "translations.json");
const cacheState = globalThis as typeof globalThis & { __snTranslationCacheLoaded?: Promise<void>; __snTranslationSaveTimer?: NodeJS.Timeout };

function loadCacheFromDisk() {
  cacheState.__snTranslationCacheLoaded ??= fs
    .readFile(CACHE_FILE, "utf8")
    .then((raw) => {
      for (const [key, value] of JSON.parse(raw) as Array<[string, string]>) if (!cache.has(key)) cache.set(key, value);
    })
    .catch(() => undefined);
  return cacheState.__snTranslationCacheLoaded;
}

function saveCacheToDisk() {
  if (cacheState.__snTranslationSaveTimer) return;
  cacheState.__snTranslationSaveTimer = setTimeout(async () => {
    cacheState.__snTranslationSaveTimer = undefined;
    try {
      await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });
      const temp = `${CACHE_FILE}.${process.pid}.tmp`;
      await fs.writeFile(temp, JSON.stringify([...cache.entries()]));
      await fs.rename(temp, CACHE_FILE);
    } catch {
      /* read-only or unavailable disk: keep the in-memory cache */
    }
  }, 2_000);
}

function remember(key: string, value: string) {
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
  cache.set(key, value);
  saveCacheToDisk();
}

async function translateWithModel(client: OpenAI, language: Lang, texts: string[]): Promise<string[]> {
  const target = language === "hi" ? "Hindi (Devanagari script)" : "Telugu (Telugu script)";
  const completion = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",
    // Translation needs no long reasoning; low effort makes replies fast and complete.
    reasoning_effort: "low",
    temperature: 0,
    max_tokens: 16_000,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          `You translate Shrimp.News website text into ${target}. Translate every input completely, ` +
          `including headlines, article text, category names, author lines and dates (e.g. "16 Dec 2026"). ` +
          `Keep numbers, currency amounts, URLs, email addresses, product codes (e.g. POND40) and the brand names ` +
          `Shrimp.News, Fishery.News and Tel-Aqua unchanged. Do not add or drop information. ` +
          `Return JSON only: {"translations":["..."]} with exactly one translation per input, in the same order.`,
      },
      { role: "user", content: JSON.stringify({ texts }) },
    ],
  });
  const parsed = JSON.parse(completion.choices[0]?.message?.content || "") as { translations?: unknown };
  if (
    !Array.isArray(parsed.translations) ||
    parsed.translations.length !== texts.length ||
    !parsed.translations.every((item) => typeof item === "string" && item.trim())
  ) {
    throw new Error("Translation provider returned an invalid response.");
  }
  return parsed.translations as string[];
}

/**
 * Translate a batch. If the model's reply is unusable, split the batch in two
 * and try each half; a single text is retried up to twice.
 */
async function translateBatch(client: OpenAI, language: Lang, texts: string[], attempt = 0): Promise<string[]> {
  try {
    return await translateWithModel(client, language, texts);
  } catch (error) {
    if (texts.length === 1) {
      if (attempt < 2) return translateBatch(client, language, texts, attempt + 1);
      throw error;
    }
    const middle = Math.ceil(texts.length / 2);
    const [first, second] = await Promise.all([
      translateBatch(client, language, texts.slice(0, middle)),
      translateBatch(client, language, texts.slice(middle)),
    ]);
    return [...first, ...second];
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as TranslateBody | null;
  const language = body?.language;
  const texts = (body?.texts || [])
    .filter((text): text is string => typeof text === "string" && Boolean(text.trim()))
    .slice(0, MAX_TEXTS);
  if ((language !== "hi" && language !== "te") || texts.length === 0) {
    return NextResponse.json({ error: "A target language and text are required." }, { status: 400 });
  }
  if (texts.reduce((total, text) => total + text.length, 0) > MAX_CHARS) {
    return NextResponse.json({ error: "Too much text in one request." }, { status: 413 });
  }

  await loadCacheFromDisk();
  const missing = [...new Set(texts.filter((text) => !cache.has(`${language}:${text}`)))];
  if (missing.length) {
    if (!rateLimit(`translate:${clientIp(request)}`, HOURLY_LIMIT, 60 * 60_000)) {
      return NextResponse.json({ error: "Translation limit reached. Please try again later." }, { status: 429 });
    }
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) return NextResponse.json({ error: "Translation service is not configured." }, { status: 503 });
    try {
      const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1", timeout: 60_000, maxRetries: 3 });
      const translations = await translateBatch(client, language, missing);
      missing.forEach((text, index) => remember(`${language}:${text}`, translations[index]));
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Translation failed." }, { status: 502 });
    }
  }

  return NextResponse.json({ translations: texts.map((text) => cache.get(`${language}:${text}`) as string) });
}
