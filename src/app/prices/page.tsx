import { SHRIMP_PRICES, SHRIMP_PRICES_REPORT_DATE } from "@/data/shrimp-prices";

/**
 * Vannamei farm-gate prices — content laid out as on the live shrimp.news/prices page
 * (eyebrow, title, introduction, then one card with the table, Market Snapshot,
 * About Shrimp Prices and Disclaimer). The site header and footer are unchanged.
 * Prices come from src/data/shrimp-prices.ts, shared with the homepage price panel.
 */
export default function PricesPage() {
  return (
    <section className="live-prices">
      <div className="live-prices-glow" aria-hidden="true" />
      <div className="live-prices-blob" aria-hidden="true" />
      <div className="live-prices-inner">
        <div className="live-prices-head">
          <p className="live-prices-eyebrow">Shrimp Prices</p>
          <h1>Vannamei Shrimp Farmgate Prices</h1>
          <p className="live-prices-intro">
            Shrimp.News brings you the latest Vannamei shrimp farmgate prices to help farmers, traders, processors, and
            buyers stay informed about current market rates. The prices below are based on the market update for{" "}
            {SHRIMP_PRICES_REPORT_DATE} and are intended for informational purposes.
          </p>
        </div>

        <div className="live-prices-card">
          <div className="live-prices-card-body">
            <h2>Latest Vannamei Shrimp Prices in India</h2>

            <div className="live-prices-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Shrimp Count</th>
                    <th scope="col">Price (₹/kg)</th>
                  </tr>
                </thead>
                <tbody>
                  {SHRIMP_PRICES.map(([count, price]) => (
                    <tr key={count}>
                      <td>{count}</td>
                      <td>{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <section>
              <h2>Market Snapshot</h2>
              <ul>
                <li>Highest Price: 20 Count – ₹710/kg</li>
                <li>Lowest Price: 200 Count – ₹180/kg</li>
                <li>Medium-sized shrimp (40–60 count) traded between ₹290–₹345/kg.</li>
                <li>Larger shrimp (20–30 count) continued to command premium prices.</li>
              </ul>
            </section>

            <section>
              <h2>About Shrimp Prices</h2>
              <p>
                Farmgate shrimp prices vary depending on shrimp count, harvest volumes, buyer demand, product quality,
                and prevailing market conditions. Regular price monitoring helps farmers plan harvests, negotiate better
                with buyers, and make informed marketing decisions.
              </p>
              <p>
                Shrimp.News publishes regular shrimp price updates to keep the shrimp industry informed with timely and
                reliable market information.
              </p>
            </section>

            <section>
              <h2>Disclaimer</h2>
              <p>
                The prices published on Shrimp.News are indicative farmgate prices collected from industry market sources
                for informational purposes only. Actual prices may vary depending on location, quality, procurement
                volume, buyer requirements, and prevailing market conditions.
              </p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
