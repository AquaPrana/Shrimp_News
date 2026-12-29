"use client";

import Link from "next/link";
import { SectionHead } from "@/components/structure/page-parts";
import {
  SHRIMP_PRICES,
  SHRIMP_PRICES_REPORT_DATE,
  SHRIMP_PRICE_HIGHLIGHTS,
} from "@/data/shrimp-prices";
import { useTelAquaOffer } from "@/hooks/use-telaqua-offer";
import { useUi } from "@/hooks/use-ui";

/**
 * "Farmgate prices" panel from the Shrimp.News reference: the site's own
 * published Vannamei prices (the /prices page) for the headline counts,
 * plus a link to the full list.
 */
export function PricePanel({ detail }: { detail?: string }) {
  const ui = useUi();
  const rows = SHRIMP_PRICES.filter(([count]) => SHRIMP_PRICE_HIGHLIGHTS.includes(count));

  return (
    <section className="rule-section" id="local-prices">
      <SectionHead
        text={ui("Farm-gate prices")}
        detail={detail ?? `${ui("Vannamei market report")} · ${SHRIMP_PRICES_REPORT_DATE}`}
      />
      <table className="price-table">
        <thead>
          <tr>
            <th scope="col">{ui("Shrimp count")}</th>
            <th scope="col">{ui("Price (₹/kg)")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([count, price]) => (
            <tr key={count}>
              <td>{count}</td>
              <td>{price}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link className="outline-action" href="/prices">
        {ui("View all published prices")}
      </Link>
    </section>
  );
}

const TELAQUA_PRODUCT = "https://www.telaqua.in/pocket-ph.html";

/**
 * Tel-Aqua product promotion (`aside.product-promo` in the reference prototype).
 * Price, code and link follow the site's own Admin → Ticker offer when one exists.
 */
export function TickerSponsor() {
  const ui = useUi();
  const { price, code, image, href, detailsHref } = useTelAquaOffer();
  const details = detailsHref || TELAQUA_PRODUCT;

  return (
    <aside className="product-promo" id="tel-aqua-offer" aria-labelledby="tel-aqua-title">
      {/* The whole card opens the Tel-Aqua cart; the two links below keep their own targets. */}
      <a
        className="product-promo-card-link"
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label="Buy the Tel-Aqua Pocket pH Meter"
        tabIndex={-1}
      />
      <div className="product-promo-copy">
        <h3 id="tel-aqua-title">Tel-Aqua Pocket pH Meter</h3>
        <p>{ui("Digital pH meter for fish and shrimp ponds.")}</p>
        <p className="product-offer">
          <strong>{price}</strong> <span>{ui("Use code")} <b>{code}</b></span>
        </p>
        <div className="product-promo-actions">
          <a className="outline-action" href={href} target="_blank" rel="noopener noreferrer sponsored">
            {ui("Buy now")}
          </a>
          <a className="product-promo-details" href={details} target="_blank" rel="noopener noreferrer sponsored">
            {ui("View current offer")}
          </a>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="product-promo-photo"
        src={image}
        alt="Orange Tel-Aqua Pocket pH meter"
        width={1024}
        height={655}
        loading="lazy"
      />
    </aside>
  );
}
