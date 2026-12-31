"use client";

import { useMarketPrices } from "@/hooks/use-market-prices";
import { isTelAquaLink, TELAQUA_PRODUCTS } from "@/hooks/use-telaqua-offer";
import type { MarketPriceItem } from "@/lib/market-data/client";

function formatUpdated(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
    .format(date);
}

function cleanOfferText(value: string) {
  return value
    .replaceAll("â", "—")
    .replaceAll("â", "’")
    .replaceAll("â¹", "₹")
    .replace(/\s*\|\s*/g, " · ");
}

function offerItem(item: MarketPriceItem, duplicate = false) {
  const offer = cleanOfferText(item.description?.trim() || item.value);
  const code = item.couponCode || offer.match(/\b[A-Z]+\d+\b/)?.[0];
  const priceMatch = offer.match(/(?:₹)\s?([\d,]+)/);
  const price = priceMatch ? `₹${Number(priceMatch[1].replaceAll(",", "")).toLocaleString("en-IN")}` : null;
  // Drop the "— ₹1799 with POND40." phrase: price and code are shown as badges, as in the prototype.
  const copy = offer
    .replace(/\s*[—–-]?\s*₹\s?[\d,]+(?:\s*(?:\/\s*kg))?(?:\s+(?:with|use code|code)\s+[A-Z0-9]+)?\s*[.!]?\s*/i, ". ")
    .replace(code ? new RegExp(`\\s*(?:with|use code|code)?\\s*${code}\\b`, "i") : /$^/, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\.\s*\./g, ".")
    .replace(/^[.\s]+|[\s.]+$/g, "")
    .trim();
  const text = [cleanOfferText(item.label), copy].filter(Boolean).join(" · ");

  // Prototype markup: "Tel-Aqua · copy · <strong>₹1,799</strong> · Use code <strong>POND40</strong>".
  return (
    <span aria-hidden={duplicate || undefined} key={`${item.id}-${duplicate ? "duplicate" : "primary"}`}>
      {text}
      {price ? <> · <strong className="offer-emphasis">{price}</strong></> : null}
      {code ? <> · Use code <strong className="offer-emphasis">{code}</strong></> : null}
    </span>
  );
}

/**
 * Scrolling offer/price ticker from the Shrimp.News reference prototype
 * (`section.market-ticker`): "Last updated", a looping track, and Pause.
 * Text, link and update time come from the site's own Admin → Ticker items.
 */
export function OfferTicker() {
  const { data, lastUpdated } = useMarketPrices();

  if (!data.length) return null;

  // The strip has no buttons, so like every Tel-Aqua card it opens the Tel-Aqua products page.
  const adminLink = data.find((item) => item.linkUrl)?.linkUrl;
  const link = isTelAquaLink(adminLink) ? TELAQUA_PRODUCTS : adminLink;
  const updated = formatUpdated(lastUpdated);

  const track = (
    <span className="offer-track">
      {data.map((item) => offerItem(item))}
      {data.map((item) => offerItem(item, true))}
    </span>
  );

  return (
    <section className="market-ticker" aria-label="Shrimp.News market and offers">
      <p className="ticker-updated">
        Last updated {updated ? <time dateTime={lastUpdated ?? undefined}>{updated}</time> : null}
      </p>
      {link ? (
        <a className="offer-link" href={link} target="_blank" rel="noopener noreferrer">
          {track}
        </a>
      ) : (
        <div className="offer-link">{track}</div>
      )}
    </section>
  );
}
