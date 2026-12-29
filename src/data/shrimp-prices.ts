/**
 * Published Vannamei farmgate prices (₹/kg), as listed on the /prices page.
 * Update here and both the Prices page and the homepage panel change together.
 */
export const SHRIMP_PRICES_REPORT_DATE = "15 July 2026";

export const SHRIMP_PRICES = [
  ["20 Count", "₹710"],
  ["25 Count", "₹570"],
  ["30 Count", "₹445"],
  ["35 Count", "₹355"],
  ["36/37 Count", "₹350"],
  ["40 Count", "₹345"],
  ["45 Count", "₹315"],
  ["46/47 Count", "₹310"],
  ["50 Count", "₹310"],
  ["60 Count", "₹290"],
  ["70 Count", "₹275"],
  ["80 Count", "₹270"],
  ["90 Count", "₹250"],
  ["100 Count", "₹240"],
  ["200 Count", "₹180"],
] as const;

/** Counts shown in the short homepage/district panel (as in the reference). */
export const SHRIMP_PRICE_HIGHLIGHTS = ["30 Count", "40 Count", "50 Count", "60 Count"];
