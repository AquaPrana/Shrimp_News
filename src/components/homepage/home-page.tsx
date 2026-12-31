"use client";

import Link from "next/link";
import { useEffect, useRef, useMemo } from "react";
import { NewsletterSection } from "@/components/homepage/newsletter-section";
import { DiseaseGuideCard } from "@/components/structure/disease-guide-card";
import {
  Byline,
  FeatureStory,
  RuledHeading,
  SectionHead,
  StoryList,
  articleDate,
  articleHref,
  dateLabel,
  storyRows,
} from "@/components/structure/page-parts";
import { PricePanel, TickerSponsor } from "@/components/structure/price-panel";
import { FitStories } from "@/components/structure/fit-stories";
import { useLanguage } from "@/context/language-context";
import {
  DISTRICTS,
  articleMatchesKeywords,
  sectionForCategory,
} from "@/data/shrimp-structure";
import { useArticles } from "@/hooks/use-articles";
import type { PublicArticle } from "@/lib/article-types";
import type { PublicEvent } from "@/lib/event-types";
import {
  selectFeaturedHomepageArticles,
  selectPopularHomepageArticles,
  selectRecentHomepageArticles,
} from "@/lib/featured-homepage-articles";
import { useUi } from "@/hooks/use-ui";
import { imageProps } from "@/lib/image-props";

/** Founders as published on the About page (names, roles, portraits). */
const FOUNDERS = [
  {
    name: "InduVardhan Reddy",
    slug: "indu-vardhan-reddy",
    role: "Founder & CEO",
    image: "/images/founders/iv-sir.jpg",
  },
  {
    name: "Suryateja Vemavarapu",
    slug: "suryateja-vemavarapu",
    role: "Co-Founder & COO",
    image: "/images/founders/surya-sir.jpg",
  },
];

export function LeadStory({ story }: { story: PublicArticle }) {
  const place = DISTRICTS.find((district) => articleMatchesKeywords(story, district.keywords))?.name;
  const date = articleDate(story);
  const href = articleHref(story);
  const image = story.featuredImageUrl || "/images/shrimpImage.jpeg";

  return (
    <section className="lead">
      <div className="lead-caption">
        <div className="story-copy">
          <p className="label">{[sectionForCategory(story.category), place].filter(Boolean).join(" · ")}</p>
          <h2>
            <Link href={href}>{story.title}</Link>
          </h2>
          {story.excerpt ? <p className="story-deck">{story.excerpt}</p> : null}
          {date ? (
            <p className="meta">
              <time dateTime={date}>{dateLabel(date)}</time>
            </p>
          ) : null}
        </div>
        {story.author ? (
          <div className="lead-author">
            <Byline author={story.author} lead readMoreHref={href} />
          </div>
        ) : null}
      </div>
      <Link href={href} className="lead-media" aria-label={`Read ${story.title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-image story-image"
          {...imageProps(image, "(max-width: 850px) 100vw, 660px")}
          alt={story.featuredImageAlt || story.title}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </Link>
    </section>
  );
}

export function LatestNews({
  stories,
  title,
  viewAllHref = "/articles",
  label,
  readMore = true,
}: {
  stories: PublicArticle[];
  /** Heading; defaults to "Latest news". */
  title?: string;
  /** "View all" link; pass null to hide it. */
  viewAllHref?: string | null;
  /** Text shown before the date instead of the story's section (e.g. a topic name). */
  label?: string;
  /** Show the "Read More" chip under each headline. */
  readMore?: boolean;
}) {
  const ui = useUi();
  const heading = title ?? ui("Latest news");
  return (
    <section className="rule-section homepage-latest">
      <RuledHeading
        title={heading}
        action={
          viewAllHref ? (
            <Link className="section-action" href={viewAllHref}>
              {ui("View all")}<span className="visually-hidden"> {heading}</span>
            </Link>
          ) : undefined
        }
      />
      <ul className="latest-feed" lang="en">
        {stories.map((story) => {
          const href = articleHref(story);
          const date = articleDate(story);
          const image = story.featuredImageUrl;
          return (
            <li className={image ? "latest-entry" : "latest-entry latest-entry-text-only"} key={story.id}>
              {image ? (
                <Link className="latest-entry-image" href={href} aria-label={`Read ${story.title}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="latest-photo story-image"
                    {...imageProps(image, "130px")}
                    alt={story.featuredImageAlt || story.title}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
              ) : null}
              <div className="latest-entry-copy">
                <p className="latest-entry-meta">
                  <span>{label ?? sectionForCategory(story.category)}</span>
                  {date ? <time dateTime={date}>{dateLabel(date)}</time> : null}
                </p>
                <h4>
                  <Link href={href}>{story.title}</Link>
                </h4>
                {readMore && story.author ? (
                  <Link className="latest-author-chip read-more shrimp-read-more" href={href}>
                    Read more<span aria-hidden="true"> →</span>
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FarmerStories({ stories }: { stories: PublicArticle[] }) {
  const ui = useUi();
  return (
    <section className="rule-section">
      <SectionHead text={ui("Farmer stories")} />
      <div className="farmer-stories" lang="en">
        {stories.map((story) => (
          <FeatureStory key={story.id} article={story} label={sectionForCategory(story.category)} />
        ))}
      </div>
    </section>
  );
}

function FoundersMessages() {
  const ui = useUi();
  return (
    <section className="rule-section contributor-module" id="founders-messages">
      <RuledHeading title={ui("Founders’ messages")} />
      <div className="contributor-grid" lang="en">
        {FOUNDERS.map((founder) => {
          const details = `/about#${founder.slug}`;
          return (
            <article key={founder.slug} className="contributor contributor-card">
              <Link className="contributor-avatar" href={details} aria-label={`Profile of ${founder.name}`}>
                <span aria-hidden="true">{founder.name[0].toUpperCase()}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...imageProps(founder.image, "64px")} alt="" width={56} height={56} loading="lazy" />
              </Link>
              <div className="contributor-copy">
                <h4>
                  <Link href={details}>{founder.name}</Link>
                </h4>
                <p className="contributor-role">{founder.role}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Keeps the end of "Latest news" (the Farmer stories rule) level with the
 * bottom of the "Most read" box on desktop, as in the reference prototype,
 * whatever the length of the day's lead story. Only the side column is extended: Latest
 * news is never stretched, so no empty space appears above Farmer stories.
 */
function useAlignLatestWithRail() {
  const frontRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const front = frontRef.current;
    if (!front) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const align = () => {
      const latest = front.querySelector<HTMLElement>(".homepage-latest");
      // The Farm-gate prices panel is the one that lines up with Latest news.
      const ranked = front.querySelector<HTMLElement>(".shrimp-rail > .rail-prices > :first-child");
      if (!latest || !ranked) return;
      ranked.style.minHeight = "";
      // Stacked (compact) layout: the rail follows the stories, nothing to align.
      if (front.closest(".site")?.classList.contains("is-compact")) return;
      if (getComputedStyle(front).gridTemplateColumns.split(" ").length < 2) return;

      const latestBox = latest.getBoundingClientRect();
      const rankedBox = ranked.getBoundingClientRect();
      // Skip hidden siblings (the mid-page ad is only shown on phones).
      let next = latest.nextElementSibling as HTMLElement | null;
      while (next && next.getClientRects().length === 0) next = next.nextElementSibling as HTMLElement | null;
      const target = next ? next.getBoundingClientRect().top : latestBox.bottom;
      const gap = target - rankedBox.bottom;
      if (gap > 0.5) ranked.style.minHeight = `${rankedBox.height + gap}px`;
    };

    // A timer (not requestAnimationFrame) so it also runs in background tabs.
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(align, 30);
    };

    schedule();
    window.addEventListener("resize", schedule);
    front.addEventListener("load", schedule, true); // images finishing
    document.fonts?.ready.then(schedule).catch(() => undefined);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", schedule);
      front.removeEventListener("load", schedule, true);
    };
  });

  return frontRef;
}

/**
 * Homepage structure from the Shrimp.News prototype: lead story, Latest beside
 * the Disease Guide, Most read, Farmer stories, Farm-gate prices, Founders'
 * messages, advertisement space and newsletter. Stories are the site's own.
 */
export function HomePage({
  initialArticles = [],
}: {
  initialArticles?: PublicArticle[];
  initialEvents?: PublicEvent[];
}) {
  const { t } = useLanguage();
  const ui = useUi();
  const { articles, loading, error } = useArticles({ limit: 60 }, initialArticles);
  const frontRef = useAlignLatestWithRail();

  const lead = selectRecentHomepageArticles(articles, 1)[0];
  const rest = articles.filter((article) => article.id !== lead?.id);
  const latest = selectRecentHomepageArticles(rest, 5);
  const popular = selectPopularHomepageArticles(articles, 5);
  const featured = selectFeaturedHomepageArticles(articles);
  // Keep the editorial order, then use recent published stories to guarantee the four rail slots.
  const mostRead = [...popular, ...featured, ...selectRecentHomepageArticles(articles, 12)]
    .filter((article, index, list) => list.findIndex((item) => item.id === article.id) === index)
    .slice(0, 4);
  const farmerStories = selectRecentHomepageArticles(
    articles.filter((article) => article.category === "Shrimp Farming"),
    3,
  );
  const shownKey = [lead, ...latest, ...mostRead, ...farmerStories].map((article) => article?.id).join(",");
  // Published stories not shown elsewhere on the page fill the column under Farm-gate prices.
  const railStories = useMemo(() => {
    const shown = new Set(shownKey.split(","));
    return storyRows(selectRecentHomepageArticles(articles.filter((article) => !shown.has(article.id)), 16));
  }, [articles, shownKey]);

  return (
    <>
      <div className="shrimp-front" ref={frontRef}>
        <div className="shrimp-news">
          {lead ? (
            <div lang="en">
              <LeadStory story={lead} />
            </div>
          ) : (
            <p role="status">{loading ? t("loadingArticles") : error || t("noArticlesFound")}</p>
          )}

          <LatestNews stories={latest} />

          {farmerStories.length > 0 ? <FarmerStories stories={farmerStories} /> : null}
        </div>

        <aside className="shrimp-rail" aria-label={ui("Farmer resources")}>
          <DiseaseGuideCard />
          {mostRead.length > 0 ? (
            <section className="rule-section ranked-stories">
              <RuledHeading title={ui("Most read")} />
              <div lang="en">
                <StoryList items={storyRows(mostRead)} ranked thumbnails />
              </div>
            </section>
          ) : null}
          <div className="rail-prices">
            <PricePanel />
          </div>
          <FitStories title={ui("More stories")} stories={railStories} />
        </aside>

        <div className="shrimp-followup">
          <FoundersMessages />
          <TickerSponsor />
        </div>
      </div>
      <NewsletterSection />
    </>
  );
}
