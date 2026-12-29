/**
 * Site-wide switches for Shrimp.News.
 *
 * LANGUAGE_SWITCHER_ENABLED
 *   false → the language menu (EN / हिन्दी / తెలుగు) is hidden and the site
 *           always shows English, even if a link carries ?lang=hi or ?lang=te.
 *   true  → the menu is shown again and Hindi/Telugu work as before.
 * All translation code (labels, /api/translate, Telugu guide pages) is kept,
 * so turning it back on is just changing this value to true.
 */
export const LANGUAGE_SWITCHER_ENABLED = false;
