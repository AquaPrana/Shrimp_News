"use client";

import Link from "next/link";
import { useState } from "react";
import { RuledHeading } from "@/components/structure/page-parts";
import { useLanguage } from "@/context/language-context";
import { useUi } from "@/hooks/use-ui";
import { imageProps } from "@/lib/image-props";

const EDITORIAL_EMAIL = "info@shrimp.news";
const CONTACT_PHONE = "+91 7075527682";

const sectionLabels = {
  foundersMessage: "Founder's Message",
  coFoundersMessage: "Co-Founder's Message",
  founderRole: "Founder & CEO",
  coFounderRole: "Co-Founder & COO",
};

const founders = [
  {
    name: "InduVardhan Reddy",
    slug: "indu-vardhan-reddy",
    image: "/images/founders/iv-sir.jpg",
    imageAlt: "InduVardhan Reddy, Founder and CEO of Shrimp News",
    imagePosition: "right",
    paragraphs: [
      "India has become one of the world's leading shrimp-producing nations. Every year, Indian shrimp reaches dining tables across continents, creating livelihoods for millions of people connected with the shrimp value chain.",
      "Yet one important question inspired the creation of Shrimp.News:",
      "Why is there no dedicated global platform that brings the entire shrimp ecosystem together?",
      "Shrimp.News was created to answer that question.",
      "Our vision goes beyond publishing news. We aim to build a knowledge platform that informs, educates, connects, and inspires everyone associated with the shrimp industry.",
      "We believe knowledge is the strongest foundation for growth.",
      "Whether it is a farmer looking for better farming practices, a processor tracking market trends, a researcher sharing scientific discoveries, or a consumer learning about the health benefits of shrimp, everyone deserves access to reliable information presented in a simple and practical way.",
      "We also believe India's next opportunity lies not only in producing shrimp for the world but also in encouraging more Indians to consume it. A stronger domestic market will support farmers, retailers, processors, and consumers while creating a more resilient shrimp industry.",
      "Shrimp.News is our commitment to building a platform that connects local knowledge with global opportunities.",
      "Thank you for being part of this journey.",
    ],
    quote:
      "Together, let us build a stronger, smarter, and more connected global shrimp community.",
  },
  {
    name: "Suryateja Vemavarapu",
    slug: "suryateja-vemavarapu",
    image: "/images/founders/surya-sir.jpg",
    imageAlt: "Suryateja Vemavarapu, Co-Founder and COO of Shrimp News",
    imagePosition: "left",
    paragraphs: [
      "The shrimp industry is evolving rapidly, driven by innovation, technology, sustainability, and changing market dynamics. As the industry grows, so does the need for reliable information that helps stakeholders make informed decisions and stay ahead of change.",
      "At Shrimp.News, our commitment is to build more than a news platform. We are creating a trusted knowledge ecosystem that connects the global shrimp community through credible journalism, practical insights, and meaningful collaboration.",
      "Every article, market update, research summary, and industry story we publish is intended to create value for farmers, businesses, researchers, policymakers, and consumers alike. We believe that informed decisions lead to stronger businesses, sustainable farming practices, and a more resilient shrimp industry.",
      "Our journey is only beginning, and we look forward to working alongside industry leaders, innovators, and professionals to shape the future of global shrimp aquaculture.",
      "Thank you for being part of Shrimp.News.",
    ],
    quote:
      "Together, we can build a more informed, connected, and progressive shrimp industry.",
  },
] as const;

/** About page in the reference prototype's layout (`aboutPage`); copy is the site's own. */
const editorialTeam = [
  {
    name: "Rahul Alwala",
    role: "Editorial & Distribution Lead | M.Sc. Fisheries Science",
    image: "/images/team/rahul-alwala.jpg",
    bio: "He specialises in aquaculture journalism and industry research. His reporting covers emerging trends and sustainable farming practices. Complex research findings are translated into practical guidance. His work supports informed decision-making among farmers.",
  },
  {
    name: "Akhila Gangishetty",
    role: "Content Editorial Head | M.Sc. Fisheries Science",
    image: "/images/team/akhila-gangishetty.jpg",
    bio: "Leads editorial planning, research and content development. Covers fisheries, aquaculture, shrimp farming and seafood markets. Focused on accurate and industry-driven journalism.",
  },
  {
    name: "Sai Sruthi Vallabdas",
    role: "Lead, Department of Farmer Care | M.Sc. Fisheries Science",
    image: "/images/team/sruthi-vallabdas.jpg",
    bio: "A fisheries professional in Farmer Care at Fishery.News. She connects with farmers, understands their challenges, answers queries and provides information and support. She is passionate about farmer engagement and growing the aquaculture and fisheries community through communication and knowledge sharing.",
  },
];

export default function AboutPage() {
  const { t } = useLanguage();
  const ui = useUi();
  const [expanded, setExpanded] = useState<string[]>([]);
  const toggleFounder = (slug: string) =>
    setExpanded((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));
  const [, ...coverage] = t("aboutBody")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    // The "Our Vision" and "Our Mission" blocks (heading + text) are not shown on this page.
    .filter((paragraph) => paragraph && !paragraph.includes("\n"));

  return (
    <>
      <p className="crumbs">
        <Link href="/">Shrimp.News</Link> / {ui("About Us")}
      </p>
      <section className="about-hero" id="about-us">
        <div>
          <h2>About Shrimp.News</h2>
          <p>
            Shrimp.News is a dedicated news and information platform covering shrimp farming and the shrimp industry.
            From farming practices, disease management and water quality to feed, technology, market prices and
            exports, we bring together information that matters to shrimp farmers and industry stakeholders.
          </p>
          <p>
            Our aim is to provide accurate, practical and relevant updates that help readers stay informed about the
            changing shrimp industry.
          </p>
          <p>
            Shrimp.News is published by <strong>Aqua AI Private Limited</strong>.
          </p>
          <nav aria-label="On this page">
            <a href="#publication-founders">Founders</a>
            <a href="#about-contact">Contact</a>
          </nav>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imageProps("/images/about/shrimp-harvest.jpg", "(max-width: 820px) 100vw, 620px")} alt="Farmers harvesting shrimp with nets in a pond" width={1400} height={1050} />
      </section>

      <section className="rule-section about-coverage">
        <RuledHeading title={ui("Our vision and mission")} />
        {coverage.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="rule-section" id="publication-founders">
        <RuledHeading title={ui("Founders’ messages")} />
        <div className="about-founders-full">
          {founders.map((founder, index) => (
            <article key={founder.slug} className="about-founder-detail" id={founder.slug} tabIndex={-1}>
              <header className="about-founder-heading">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...imageProps(founder.image, "88px")} alt={founder.name} width={88} height={88} loading="lazy" />
                <div>
                  <p className="label">{index === 0 ? sectionLabels.founderRole : sectionLabels.coFounderRole}</p>
                  <h4>{founder.name}</h4>
                  <p>{index === 0 ? sectionLabels.foundersMessage : sectionLabels.coFoundersMessage}</p>
                </div>
              </header>
              <div
                className={`article-copy about-founder-copy${expanded.includes(founder.slug) ? "" : " is-collapsed"}`}
                id={`${founder.slug}-message`}
              >
                {(expanded.includes(founder.slug) ? founder.paragraphs : founder.paragraphs.slice(0, 1)).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <button
                type="button"
                className="read-more shrimp-read-more about-founder-toggle"
                aria-expanded={expanded.includes(founder.slug)}
                aria-controls={`${founder.slug}-message`}
                onClick={() => toggleFounder(founder.slug)}
              >
                {expanded.includes(founder.slug) ? "Read less" : "Read more"}
                <span aria-hidden="true">{expanded.includes(founder.slug) ? " ↑" : " →"}</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="rule-section" id="editorial-team">
        <RuledHeading title="Editorial team" />
        <div className="about-team-grid">
          {editorialTeam.map((member) => (
            <article key={member.role} className="about-team-card">
              <header>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...imageProps(member.image, "90px")} alt={member.name || member.role} width={90} height={90} loading="lazy" />
                <div>
                  {member.name ? (
                    <>
                      <h4>{member.name}</h4>
                      <p className="about-team-role">{member.role}</p>
                    </>
                  ) : (
                    <h4>{member.role}</h4>
                  )}
                </div>
              </header>
              <p>{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rule-section" id="about-contact">
        <RuledHeading title="Contact Us" />
        <p>For editorial enquiries, story submissions, partnerships and advertising, contact the Shrimp.News team.</p>
        <p>
          General enquiries <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`}>{CONTACT_PHONE}</a>
        </p>
        <p>
          For story tips, corrections and editorial enquiries, contact the Shrimp.News editorial team at{" "}
          <a href={`mailto:${EDITORIAL_EMAIL}`}>{EDITORIAL_EMAIL}</a>.
        </p>
        <address className="about-address">
          Address: Myrah Avenue, 4D, Siddhi Vinayak Nagar, Ayyappa Society, Madhapur, Hyderabad, Telangana 500081,
          India.
        </address>
      </section>
    </>
  );
}
