"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useTelAquaOffer } from "@/hooks/use-telaqua-offer";
import { chooseAdGaps } from "@/lib/ad-positions";

const POPUP_SEEN_KEY = "shrimp-telaqua-popup-closed";

/** First card / panel of each page type; the top ad lines up with it. */
const FIRST_PANEL =
  ".shrimp-desk-side, .district-title, .about-hero, .approved-contact, .approved-policy, .live-prices-inner, .article-heading";

function TelAquaAdCard({ offer }: { offer: ReturnType<typeof useTelAquaOffer> }) {
  return (
    <aside className="telaqua-side-ad" aria-label="Advertisement">
      {/* The card opens the Tel-Aqua products page; the button opens the cart with one pH meter. */}
      <div className="telaqua-ad-card">
        <a className="telaqua-card-link" href={offer.productsHref} target="_blank" rel="noopener noreferrer sponsored" aria-label="See Tel-Aqua products" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={offer.image} alt="Tel-Aqua Pocket pH meter" loading="lazy" />
        <span className="telaqua-ad-body">
          <strong className="telaqua-ad-title">Tel-Aqua Pocket pH Meter</strong>
          <span className="telaqua-ad-text">Digital pH meter for fish and shrimp ponds.</span>
          <span className="telaqua-ad-price">
            {offer.price} <span>Code {offer.code}</span>
          </span>
          <a className="telaqua-ad-cta" href={offer.cartHref} target="_blank" rel="noopener noreferrer sponsored" aria-label="Buy now: Tel-Aqua Pocket pH Meter">
            Buy now →
          </a>
        </span>
      </div>
    </aside>
  );
}

/** Page parts whose direct children are whole blocks of content, so an ad can go between them. */
const FLOW_CONTAINERS =
  "main.site-content, .site-content .shrimp-front, .site-content .shrimp-news, .site-content .shrimp-rail, .site-content .shrimp-followup, .site-content .shrimp-desk, .site-content .shrimp-desk-main, .site-content .shrimp-desk-list, .site-content .shrimp-desk-side, .site-content .article-column, .site-content .article-copy, .site-content .article-prose, .site-content .article-prose > *, .site-content section, .site-content article, .site-content main > div, .site-content .article-copy .wrap, .site-content ul, .site-content ol, .site-content .live-prices-card, .site-content .live-prices-card-body";
const AD_HOST = "telaqua-inline-ad";

function stacksVertically(element: Element) {
  const style = getComputedStyle(element);
  if (style.display === "grid") return style.gridTemplateColumns.split(" ").length === 1;
  if (style.display === "flex") return style.flexDirection === "column";
  return style.display === "block" || style.display === "flow-root";
}

/**
 * True once React has taken over the server-rendered page. Until then an extra element between the
 * stories would make React throw the server page away and build it again. React marks each element
 * it has taken over; stored article HTML (`.article-prose`) is not marked, so it is left out.
 */
function isPageReady(main: HTMLElement) {
  return [...main.querySelectorAll("section, article, li")].every(
    (element) => element.closest(".article-prose") || Object.keys(element).some((key) => key.startsWith("__react")),
  );
}

/**
 * Tel-Aqua ads on phones and tablets, where there is no ad column: up to three on every page,
 * spread through the content by `chooseAdGaps` so that two ads never follow each other.
 */
export function TelAquaFlowAds() {
  const offer = useTelAquaOffer();
  const pathname = usePathname();
  const [hosts, setHosts] = useState<HTMLElement[]>([]);

  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main.site-content");
    if (!main) return;
    const narrow = window.matchMedia("(max-width: 1199px)");
    const slots = [0, 1, 2].map(() => {
      const host = document.createElement("div");
      host.className = AD_HOST;
      return host;
    });

    const place = () => {
      if (!narrow.matches) {
        slots.forEach((slot) => slot.remove());
        setHosts([]);
        return;
      }
      const top = main.getBoundingClientRect().top;
      // Measure as if our own ads were not there, so placing them again gives the same result.
      const placed = slots.filter((slot) => slot.isConnected).map((slot) => {
        const box = slot.getBoundingClientRect();
        const style = getComputedStyle(slot);
        return { at: box.top - top, height: box.height + parseFloat(style.marginTop) + parseFloat(style.marginBottom) };
      });
      const clean = (y: number) => y - placed.reduce((sum, ad) => (ad.at < y ? sum + ad.height : sum), 0);
      const width = main.clientWidth;
      const seen = new Set<number>();
      const gaps: { y: number; after: Element; inside: boolean }[] = [];
      for (const container of document.querySelectorAll(FLOW_CONTAINERS)) {
        if (container.closest(".product-promo, .newsletter, .sign-up, .article-heading, .page-title, .shrimp-desk-story, .lead, form, nav, li, table, figure, [class*='telaqua']")) continue;
        if (container.getBoundingClientRect().width < width * 0.8 || !stacksVertically(container)) continue;
        // Lists and framed boxes are only opened when the page has no better place for an ad.
        const box = container.getBoundingClientRect();
        const look = getComputedStyle(container);
        const isList = container.matches("ul, ol");
        const inside = box.height < 1500 && (isList || parseFloat(look.borderTopWidth) + parseFloat(look.borderLeftWidth) > 0 || look.boxShadow !== "none");
        if (inside && box.height < (isList ? 300 : 700)) continue;
        const children = [...container.children].filter((child) => !child.classList.contains(AD_HOST) && child.getClientRects().length > 0);
        if (children.some((child) => getComputedStyle(child).order !== "0")) continue;
        children.slice(0, -1).forEach((child) => {
          // A heading stays with the text under it, and the page title with the first story.
          if (child.matches("h1, h2, h3, h4, h5, h6, .section-head, .crumbs, .page-title, .article-heading, .article-tags, .translation-note, [class*='telaqua']")) return;
          const y = clean(child.getBoundingClientRect().bottom - top);
          const key = Math.round(y / 12);
          if (!inside && seen.has(key)) return;
          if (!inside) seen.add(key);
          gaps.push({ y, after: child, inside });
        });
      }
      gaps.sort((a, b) => a.y - b.y);
      const fixed = [...main.querySelectorAll(".product-promo")].filter((ad) => ad.getClientRects().length > 0).map((ad) => {
        const box = ad.getBoundingClientRect();
        return { top: clean(box.top - top), bottom: clean(box.bottom - top) };
      });
      const options = {
        height: clean(main.getBoundingClientRect().bottom - top),
        firstScreen: Math.max(300, window.innerHeight - (top + window.scrollY)),
        fixed,
      };
      const open = gaps.filter((gap) => !gap.inside);
      const first = chooseAdGaps(open, options).map((index) => open[index]);
      const all = first.length + fixed.length < 3 ? chooseAdGaps(gaps, options).map((index) => gaps[index]) : [];
      const chosen = all.length > first.length ? all : first;
      slots.forEach((slot, i) => {
        const after = chosen[i]?.after;
        if (!after) slot.remove();
        else if (slot.previousElementSibling !== after) after.after(slot);
        if (after?.parentElement?.matches("ul, ol")) slot.setAttribute("role", "listitem");
        else slot.removeAttribute("role");
      });
      setHosts(slots.filter((slot) => slot.isConnected));
    };

    let timer: number | undefined;
    const giveUpWaiting = Date.now() + 6000;
    let ready = false;
    const run = () => {
      if (!ready && Date.now() < giveUpWaiting) {
        // One more short wait after the page is ready lets React finish what it has started.
        ready = isPageReady(main);
        timer = window.setTimeout(run, ready ? 350 : 150);
        return;
      }
      place();
    };
    const later = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, delay);
    };
    later(60);
    // The next archive page or late stories change the content, so the ads are spread again.
    const observer = new MutationObserver((changes) => {
      const isContent = (node: Node) => node instanceof Element && !node.closest(`.${AD_HOST}, .telaqua-side-ads`);
      if (changes.some((change) => isContent(change.target) && [...change.addedNodes, ...change.removedNodes].some(isContent))) later(150);
    });
    observer.observe(main, { childList: true, subtree: true });
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastWidth) return; // Phone address bar showing or hiding.
      lastWidth = window.innerWidth;
      later(200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      slots.forEach((slot) => slot.remove());
    };
  }, [pathname]);

  return hosts.map((host, i) => createPortal(<TelAquaAdCard offer={offer} />, host, `ad-${i}`));
}

/**
 * Tel-Aqua ads in the right-hand margin of every page: one at the top, one in the middle
 * and one at the end. Short pages show fewer ads
 * so they never run into the footer. Below 1200px `TelAquaFlowAds` shows them in the content instead.
 */
export function TelAquaSideAds({ isHome }: { isHome: boolean }) {
  const offer = useTelAquaOffer();
  const pathname = usePathname();
  const isArticle = pathname.startsWith("/articles/");
  const ref = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(3);
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const measure = () => {
      const box = parent.getBoundingClientRect();
      // The first ad starts on the same line as the page's first card or panel (heading stays above).
      const line = parent.querySelector(FIRST_PANEL);
      const start = line ? Math.round(line.getBoundingClientRect().top - box.top) : null;
      setTop(start);
      // Only as many ads as fit below that line without touching each other or the footer.
      const free = box.height - (start ?? 52) - 44;
      const card = ref.current?.querySelector<HTMLElement>(".telaqua-side-ad")?.offsetHeight || 400;
      setRoom(Math.min(3, Math.max(1, Math.floor((free + 24) / (card + 24)))));
    };
    // Measure again shortly after a change, once the layout for the new width has settled.
    let timer: number | undefined;
    const update = () => {
      measure();
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 200);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    window.addEventListener("resize", update);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const slots = ["top", "middle", "end"].slice(0, room);
  return (
    <div ref={ref} className="telaqua-side-ads" data-slots={slots.length} data-home={isHome || undefined} data-article={isArticle || undefined}
      style={top === null ? undefined : ({ "--ad-top": `${top}px` } as CSSProperties)}
    >
      {slots.map((slot) => (
        <div key={slot} className={`telaqua-side-slot telaqua-side-${slot}`}>
          <TelAquaAdCard offer={offer} />
        </div>
      ))}
    </div>
  );
}

/** Tel-Aqua popup shown when the site opens; × (or Esc / clicking outside) closes it for this visit. */
export function TelAquaPopup() {
  const offer = useTelAquaOffer();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const isPhone = window.matchMedia("(max-width: 820px)").matches;
    // Phones: never cover an article. The popup waits for the next non-article page.
    if (pathname.startsWith("/articles/") && isPhone) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(POPUP_SEEN_KEY) === "1";
    } catch {}
    if (seen) return;
    if (isPhone) {
      // Phones: no ad straight away. It opens after a screen of reading, when no other ad is in view.
      const onScroll = () => {
        if (window.scrollY < window.innerHeight) return;
        const adInView = [...document.querySelectorAll(".telaqua-ad-card, .product-promo")].some((ad) => {
          const box = ad.getBoundingClientRect();
          return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
        });
        if (adInView) return;
        window.removeEventListener("scroll", onScroll);
        setOpen(true);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
    const timer = window.setTimeout(() => setOpen(true), 900);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    try {
      sessionStorage.setItem(POPUP_SEEN_KEY, "1");
    } catch {}
  }

  if (!open) return null;
  return (
    <div className="telaqua-popup-backdrop" onClick={close}>
      <div
        className="telaqua-popup"
        role="dialog"
        aria-modal="true"
        aria-label="Tel-Aqua advertisement"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="telaqua-popup-close" onClick={close} aria-label="Close advertisement">
          ×
        </button>
        <div className="telaqua-popup-card">
          <div className="telaqua-popup-inner">
            <a className="telaqua-card-link" href={offer.productsHref} target="_blank" rel="noopener noreferrer sponsored" aria-label="See Tel-Aqua products" onClick={close} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={offer.image} alt="Tel-Aqua Pocket pH meter" />
            <span className="telaqua-popup-body">
              <strong className="telaqua-popup-title">Tel-Aqua Pocket pH Meter</strong>
              <span className="telaqua-ad-text">Lab in your pocket — take control of your pond pH.</span>
              <span className="telaqua-ad-price">
                {offer.price} <span>Use code {offer.code}</span>
              </span>
              <a className="telaqua-popup-cta" href={offer.cartHref} target="_blank" rel="noopener noreferrer sponsored" aria-label="Buy now: Tel-Aqua Pocket pH Meter" onClick={close}>
                Buy now
              </a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
