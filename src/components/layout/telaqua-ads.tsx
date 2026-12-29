"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { useTelAquaOffer } from "@/hooks/use-telaqua-offer";

const POPUP_SEEN_KEY = "shrimp-telaqua-popup-closed";

/** First card / panel of each page type; the top ad lines up with it. */
const FIRST_PANEL =
  ".shrimp-desk-side, .district-title, .about-hero, .approved-contact, .approved-policy, .live-prices-inner, .article-heading";

function TelAquaAdCard({ offer }: { offer: ReturnType<typeof useTelAquaOffer> }) {
  return (
    <aside className="telaqua-side-ad" aria-label="Advertisement">
      <a href={offer.href} target="_blank" rel="noopener noreferrer sponsored" aria-label="Buy the Tel-Aqua Pocket pH Meter">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={offer.image} alt="Tel-Aqua Pocket pH meter" loading="lazy" />
        <span className="telaqua-ad-body">
          <strong className="telaqua-ad-title">Tel-Aqua Pocket pH Meter</strong>
          <span className="telaqua-ad-text">Digital pH meter for fish and shrimp ponds.</span>
          <span className="telaqua-ad-price">
            {offer.price} <span>Code {offer.code}</span>
          </span>
          <span className="telaqua-ad-cta">Buy now →</span>
        </span>
      </a>
    </aside>
  );
}

/** Mid-page Tel-Aqua ad for phones and tablets (hidden where the right-hand ad column is shown). */
export function TelAquaInlineAd() {
  const offer = useTelAquaOffer();
  return (
    <div className="telaqua-inline-ad">
      <TelAquaAdCard offer={offer} />
    </div>
  );
}

/**
 * Tel-Aqua ads in the right-hand margin of every page: one at the top, one in the middle
 * and one at the end. Short pages show fewer ads
 * so they never run into the footer. Below 1200px there is no ad column, so one ad is
 * shown in the page flow after the content instead (never over the text), together with
 * `TelAquaInlineAd` mid-page. Articles then only have the one straight after the text.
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
      setRoom(free > 1250 ? 3 : free > 700 ? 2 : 1);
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
    // Phones: never cover an article. The popup waits for the next non-article page.
    if (pathname.startsWith("/articles/") && window.matchMedia("(max-width: 820px)").matches) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(POPUP_SEEN_KEY) === "1";
    } catch {}
    if (seen) return;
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
        <a href={offer.href} target="_blank" rel="noopener noreferrer sponsored" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={offer.image} alt="Tel-Aqua Pocket pH meter" />
          <span className="telaqua-popup-body">
            <strong className="telaqua-popup-title">Tel-Aqua Pocket pH Meter</strong>
            <span className="telaqua-ad-text">Lab in your pocket — take control of your pond pH.</span>
            <span className="telaqua-ad-price">
              {offer.price} <span>Use code {offer.code}</span>
            </span>
            <span className="telaqua-popup-cta">Buy now</span>
          </span>
        </a>
      </div>
    </div>
  );
}
