/**
 * District farm-gate prices (Vannamei, ₹/kg) shown on each Andhra Pradesh
 * district page, e.g. /andhra-pradesh/srikakulam.
 *
 * HOW TO UPDATE: add or edit the rows for a district below. Use real,
 * published prices only. A district with no rows shows "not published yet"
 * and links to the statewide price report on /prices.
 *
 * Example:
 *   srikakulam: [
 *     { count: "40 count", price: "₹345", updated: "22 Dec 2026, 10:00 AM" },
 *     { count: "60 count", price: "₹290", updated: "22 Dec 2026, 10:00 AM" },
 *   ],
 */
export type DistrictPriceRow = {
  /** Shrimp count, e.g. "40 count". */
  count: string;
  /** Price per kg, e.g. "₹345". */
  price: string;
  /** When this price was updated, e.g. "22 Dec 2026, 10:00 AM". */
  updated: string;
};

export const DISTRICT_PRICES: Record<string, DistrictPriceRow[]> = {
  nellore: [],
  prakasam: [],
  krishna: [],
  "west-godavari": [],
  "east-godavari": [],
  kakinada: [],
  srikakulam: [],
};

export function getDistrictPrices(slug: string): DistrictPriceRow[] {
  return DISTRICT_PRICES[slug] ?? [];
}
