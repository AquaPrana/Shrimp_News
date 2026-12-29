"use client";

import { useMarketPrices } from "@/hooks/use-market-prices";

const TELAQUA_CART = "https://www.telaqua.in/cart-products.html";
const TELAQUA_PHOTO = "https://www.telaqua.in/assets/images/science/enhanced-02-splash-gray.png?v=1";

/** The admin link, except that the bare telaqua.in home page (or no link) opens the cart. */
function adLink(linkUrl: string | null | undefined) {
  if (!linkUrl) return TELAQUA_CART;
  try {
    const url = new URL(linkUrl);
    const isTelAquaHome = /^(www\.)?telaqua\.in$/i.test(url.hostname) && url.pathname === "/" && !url.search;
    return isTelAquaHome ? TELAQUA_CART : url.href;
  } catch {
    return TELAQUA_CART;
  }
}

/**
 * Tel-Aqua ad details for every ad on the site (side ads, popup, home banner).
 * Image, link, price and coupon all come from the Tel-Aqua item in Admin → Ticker.
 */
export function useTelAquaOffer() {
  const { data } = useMarketPrices();
  const promos = data.filter((item) => item.type !== "market" && item.type !== "feed");
  const promo =
    promos.find((item) => /tel-?\s?aqua/i.test(`${item.label} ${item.campaignName ?? ""} ${item.linkUrl ?? ""}`)) ?? promos[0];
  const value = promo?.value || promo?.description || "";
  return {
    price: value.match(/₹\s?[\d,]+/)?.[0]?.replace(/\s/g, "").replace(/,+$/, "") || "₹1,799",
    code: promo?.couponCode || value.match(/\b(?:with|code)\s+([A-Z0-9]{4,})\b/i)?.[1] || "POND40",
    image: promo?.imageUrl || TELAQUA_PHOTO,
    href: adLink(promo?.linkUrl),
    detailsHref: promo?.linkUrl || null,
  };
}
