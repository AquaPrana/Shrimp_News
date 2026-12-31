"use client";

import { useMarketPrices } from "@/hooks/use-market-prices";

/** Tel-Aqua "All products" page: opened by a click anywhere on an ad except its buttons. */
export const TELAQUA_PRODUCTS = "https://www.telaqua.in/products.html";
/**
 * Tel-Aqua cart with one Pocket pH Meter (PHM-001) in it: opened by the ad buttons. The Tel-Aqua
 * cart adds the meter only when it is not already there, so repeated clicks do not raise the quantity.
 */
export const TELAQUA_CART = "https://www.telaqua.in/cart-products.html?add=PHM-001";
const TELAQUA_PHOTO = "https://www.telaqua.in/assets/images/science/enhanced-02-splash-gray.png?v=1";

export function isTelAquaLink(linkUrl: string | null | undefined) {
  try {
    return /^(www\.)?telaqua\.in$/i.test(new URL(linkUrl ?? "").hostname);
  } catch {
    return false;
  }
}

/**
 * Tel-Aqua ad details for every ad on the site (side ads, popup, home banner).
 * Image, price and coupon come from the Tel-Aqua item in Admin → Ticker. The card always opens the
 * Tel-Aqua products page and the buttons always open the cart with one pH meter.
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
    productsHref: TELAQUA_PRODUCTS,
    cartHref: TELAQUA_CART,
  };
}
