/** Hosts allowed in next.config.ts (`images.remotePatterns`). */
const OPTIMIZED_HOSTS = /^(www\.)?shrimp\.news$|\.(hostinger|hostingersite|amazonaws)\.com$|\.cloudfront\.net$/i;
/** Widths served by the Next.js image route with its default settings. */
const WIDTHS = [128, 256, 384, 640, 828, 1200];
const OPTIMIZER = "/_next/image";

function optimizable(src: string) {
  if (src.startsWith("/")) return !src.startsWith("//") && !src.startsWith(OPTIMIZER) && !/\.(svg|gif)$/i.test(src);
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_HOSTS.test(url.hostname) && !/\.(svg|gif)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

const optimized = (src: string, width: number) => `${OPTIMIZER}?url=${encodeURIComponent(src)}&w=${width}&q=75`;

/**
 * `src`, `srcSet` and `sizes` for a plain <img>, so the browser downloads a photo of about the size
 * it is shown at instead of the full upload. `sizes` is the shown width, e.g. "120px" or
 * "(max-width: 820px) 100vw, 650px". Other image addresses are returned unchanged.
 */
export function imageProps(src: string, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  if (!optimizable(src)) return { src };
  return { sizes, srcSet: WIDTHS.map((width) => `${optimized(src, width)} ${width}w`).join(", "), src: optimized(src, 640) };
}

/** The uploaded photo behind an optimized address, or null when the address is not an optimized one. */
export function originalImage(address: string): string | null {
  try {
    const url = new URL(address, "https://shrimp.news");
    return url.pathname === OPTIMIZER ? url.searchParams.get("url") : null;
  } catch {
    return null;
  }
}
