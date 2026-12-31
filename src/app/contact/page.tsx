import type { Metadata } from "next";
import { Crumbs } from "@/components/structure/page-parts";
import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_MAP_EMBED,
  CONTACT_MAP_LINK,
  CONTACT_PHONE,
  CONTACT_PHONE_LINK,
  CONTACT_WHATSAPP_LINK,
} from "@/data/contact-details";

export const metadata: Metadata = { title: "Contact Us | Shrimp.News" };

/** Contact Us (prototype `#info?page=contact`): enquiries, address and location map. */
export default function ContactPage() {
  return (
    <>
      <Crumbs items={[{ label: "Contact Us" }]} />
      <section className="page-title">
        <h2>Contact Us</h2>
        <p>Shrimp.News</p>
      </section>
      <section className="approved-contact">
        <article className="service-card">
          <h3>Editorial enquiries</h3>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p>
            <a href={`tel:${CONTACT_PHONE_LINK}`}>{CONTACT_PHONE}</a>
          </p>
          <p>
            <a href={CONTACT_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp
            </a>
          </p>
        </article>
        <article className="service-card">
          <h3>Our address</h3>
          <address>{CONTACT_ADDRESS}</address>
          <a className="outline-action" href={CONTACT_MAP_LINK} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </article>
        <article className="service-card contact-map-card" aria-labelledby="contact-map-heading">
          <h3 id="contact-map-heading">Location map</h3>
          <iframe
            className="contact-map"
            title="Shrimp.News office location map"
            src={CONTACT_MAP_EMBED}
            width={900}
            height={370}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <p className="contact-map-link">
            <a className="outline-action" href={CONTACT_MAP_LINK} target="_blank" rel="noopener noreferrer">
              Open location in Google Maps
            </a>
          </p>
        </article>
      </section>
    </>
  );
}
