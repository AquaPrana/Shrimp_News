/** Brand assets from telaqua.in (the advertiser's own site). */
const TELAQUA_HERO = "https://telaqua.in/assets/images/hero/hero-slider-first-slide.png";

/**
 * Placeholder Tel-Aqua banner for the homepage Advertisement Space.
 * Text, price, code and link come from the Admin → Ticker offer. If that
 * ticker item has an image, the uploaded image is shown instead.
 */
export function TelAquaBanner({
  advertiser,
  headline,
  offer,
  price,
  code,
  href,
  imageUrl,
}: {
  advertiser: string;
  headline?: string;
  offer?: string;
  price?: string;
  code?: string;
  href: string;
  imageUrl?: string | null;
}) {
  return (
    <aside className="sponsor sponsor-banner" aria-labelledby="sponsor-label">
      <span className="sponsor-label" id="sponsor-label">
        Advertisement Space
      </span>
      <a
        className={imageUrl ? "ad-banner ad-banner-uploaded" : "ad-banner"}
        style={imageUrl ? undefined : { backgroundImage: `url("${TELAQUA_HERO}")` }}
        href={href} target="_blank" rel="noopener noreferrer" aria-label={`${advertiser} offer: ${offer ?? headline ?? ""}`}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="ad-banner-image" src={imageUrl} alt={`${advertiser} – ${headline ?? "offer"}`} />
        ) : (
          <span className="ad-banner-copy ad-banner-reference-copy">
            <span className="ad-banner-headline">
              Tel-Aqua<br />Pocket<br />pH Meter
            </span>
            <span className="ad-banner-offer">Digital pH meter for fish and shrimp ponds.</span>
            <span className="ad-banner-deal">
              <span className="ad-banner-price">{price || "₹1,799"}</span>
              <span className="ad-banner-code">Use code <strong>{code || "POND40"}</strong></span>
            </span>
            <span className="ad-banner-actions">
              <span className="ad-banner-cta">Buy now</span>
              <span className="ad-banner-secondary">View current offer</span>
            </span>
          </span>
        )}
      </a>
    </aside>
  );
}
