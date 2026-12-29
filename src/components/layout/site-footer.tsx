"use client";

import Link from "next/link";
import { FOOTER_SOCIAL, InterfaceIcon } from "@/components/layout/interface-icons";
import { goHomeTop, goToPageSection } from "@/components/layout/go-home-top";
import { FISHERY_NEWS_URL, SECTION_NAV } from "@/data/shrimp-structure";
import { useUi } from "@/hooks/use-ui";

/** Publication footer from the Shrimp.News reference prototype. */
export function SiteFooter() {
  const ui = useUi();
  function backToTop() {
    const top = document.getElementById("publication-top");
    if (top) top.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }

  return (
    <footer className="site-footer" id="publication-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-logo" href="/" scroll aria-label="Shrimp.News home" onClick={goHomeTop}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shrimp-news-logo-footer.png" width={140} height={58} alt="Shrimp.News" />
          </Link>
          <nav className="footer-social" aria-label={ui("Follow Shrimp.News")}>
            {FOOTER_SOCIAL.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                <InterfaceIcon name={name} />
              </a>
            ))}
          </nav>
        </div>
        <div className="footer-intro">
          <p>{ui("News and market updates for the shrimp industry, with reporting on farming, health and technology.")}</p>
        </div>
        <div className="footer-column">
          <nav className="footer-section-links" aria-label={ui("Sections")}>
            {SECTION_NAV.map((section) => (
              <Link key={section.href} href={section.href}>
                {ui(section.label)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-column">
          <nav className="footer-info-links" aria-label={ui("Publication information")}>
            <Link href="/about#about-us" onClick={goToPageSection("/about", "about-us")}>
              {ui("About Us")}
            </Link>
            <Link href="/editorial-policy">{ui("Editorial Policy")}</Link>
            <Link href="/privacy-policy">{ui("Privacy Policy")}</Link>
            <Link href="/contact">{ui("Contact Us")}</Link>
            <Link href="/prices">{ui("Published farm-gate prices")}</Link>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Shrimp.News</p>
        <a className="footer-sister" href={FISHERY_NEWS_URL}>Fishery.News</a>
        <button className="footer-to-top" type="button" onClick={backToTop}>{ui("Back to top")}</button>
      </div>
    </footer>
  );
}
