/**
 * Building blocks that reproduce the Shrimp.News prototype markup
 * (FN-SN-Editorial-Prototype). Styles live in src/app/shrimp-site.css.
 * Content always comes from the site's own articles and copy.
 */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { JumpLink } from "@/components/structure/jump-link";
import {
  DISTRICTS,
  sectionForCategory,
  type District,
  type GuideLanguage,
} from "@/data/shrimp-structure";
import type { PublicArticle } from "@/lib/article-types";
import { imageProps } from "@/lib/image-props";
import { baseSlug } from "@/lib/public-articles-shared";

export function dateLabel(date: string | null | undefined) {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/** URL-safe author slug, e.g. "Shrimp News Editorial" → "shrimp-news-editorial". */
export function authorSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function authorHref(name: string) {
  return `/authors/${authorSlug(name)}`;
}

export function articleHref(article: PublicArticle) {
  return `/articles/${baseSlug(article.slug)}`;
}

export function articleDate(article: PublicArticle) {
  return article.publishedAt || article.createdAt;
}

export function SectionHead({ text, detail }: { text: string; detail?: string }) {
  return (
    <div className="section-head">
      <h3>{text}</h3>
      {detail ? <p>{detail}</p> : null}
    </div>
  );
}

export type StoryRow = {
  key: string;
  title: string;
  meta?: string;
  href?: string;
  image?: string | null;
  /** Byline shown at the right of the row, as in the reference. */
  author?: string | null;
  /** False on the author's own page, where the byline is plain text. */
  linkAuthor?: boolean;
};

export function storyRows(articles: PublicArticle[]): StoryRow[] {
  return articles.map((article) => ({
    key: article.id,
    title: article.title,
    meta: [sectionForCategory(article.category), dateLabel(articleDate(article))]
      .filter(Boolean)
      .join(" · "),
    href: articleHref(article),
    image: article.featuredImageUrl,
    author: article.author,
  }));
}

export function StoryList({
  items,
  ranked = false,
  thumbnails = false,
  archive = false,
  className,
}: {
  items: StoryRow[];
  ranked?: boolean;
  /** Show story photos (`storyRows(items, true)` in the reference). */
  thumbnails?: boolean;
  /** Prototype archive rows: larger thumbnail column (`.archive-story-list`). */
  archive?: boolean;
  className?: string;
}) {
  const showPhotos = archive || thumbnails;
  const rows = items.map((item, index) => {
    const copy = (
      <>
        <span>{item.title}</span>
        {item.meta ? <span className="row-meta">{item.meta}</span> : null}
      </>
    );
    return (
      <li key={item.key}>
        {ranked ? <span className="list-number">{index + 1}</span> : null}
        {showPhotos && item.image ? (
          <span className="latest-thumbnail" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="latest-photo story-image" {...imageProps(item.image, archive ? "210px" : "130px")} alt={item.title} loading="lazy" decoding="async" />
          </span>
        ) : archive ? (
          <span className="archive-thumbnail-fallback" aria-hidden="true">SN</span>
        ) : null}
        {item.href ? (
          <Link className="row-copy" href={item.href}>
            {copy}
          </Link>
        ) : (
          <div className="row-copy">{copy}</div>
        )}
        <Byline author={item.author} compact linked={item.linkAuthor !== false} readMoreHref={item.href} />
      </li>
    );
  });
  const listClass = ["story-list", archive ? "archive-story-list" : "", className || ""].filter(Boolean).join(" ");
  return ranked ? <ol className={listClass}>{rows}</ol> : <ul className={listClass}>{rows}</ul>;
}

/** Author credit (`byline` in the reference prototype). */
export function Byline({
  author,
  compact = false,
  lead = false,
  role,
  portrait,
  linked = true,
  readMoreHref,
}: {
  author?: string | null;
  compact?: boolean;
  lead?: boolean;
  role?: string;
  portrait?: string | null;
  linked?: boolean;
  /** When set, show "Read More" linking to the story instead of the author's name. */
  readMoreHref?: string;
}) {
  if (!author) return null;
  const className = compact ? "byline byline-compact" : "byline";
  if (readMoreHref?.startsWith("#")) {
    return (
      <JumpLink className={`${className} read-more shrimp-read-more`} href={readMoreHref as `#${string}`}>
        Read more<span aria-hidden="true"> →</span>
      </JumpLink>
    );
  }
  if (readMoreHref) {
    return (
      <Link className={`${className} read-more shrimp-read-more`} href={readMoreHref}>
        Read more<span aria-hidden="true"> →</span>
      </Link>
    );
  }
  const credit = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {portrait ? <img className="headshot" src={portrait} alt="" width={44} height={44} /> : null}
      <span>
        {lead ? <span className="lead-by-prefix">By </span> : null}
        {author}
        {!compact && role ? <span className="role">{role}</span> : null}
      </span>
    </>
  );
  return linked ? (
    <Link className={className} href={authorHref(author)}>
      {credit}
    </Link>
  ) : (
    <span className={className}>{credit}</span>
  );
}

/** Heading with a rule and optional action (`ruledHeading` in the reference). */
export function RuledHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="ruled-heading">
      <h3>{title}</h3>
      {action}
    </div>
  );
}

/** Date and compact byline under a story card (`storyCredit` in the reference). */
export function StoryCredit({ article, full = false }: { article: PublicArticle; full?: boolean }) {
  const date = articleDate(article);
  if (!date && !article.author) return null;
  return (
    <div className="story-credit">
      {date ? (
        <p className="meta">
          <time dateTime={date}>{dateLabel(date)}</time>
        </p>
      ) : null}
      <Byline author={article.author} compact={!full} readMoreHref={full ? "#article-body" : articleHref(article)} />
    </div>
  );
}

/** Story card with label, photo, headline and credit (`feature` in the reference). */
export function FeatureStory({ article, label }: { article: PublicArticle; label: string }) {
  const href = articleHref(article);
  return (
    <section className="substory">
      <p className="label">{label}</p>
      {article.featuredImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="feature-media story-image"
          {...imageProps(article.featuredImageUrl, "(max-width: 820px) 100vw, 240px")}
          alt={article.featuredImageAlt || article.title}
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <h3>
        <Link className="text-link" href={href}>
          {article.title}
        </Link>
      </h3>
      <StoryCredit article={article} />
    </section>
  );
}

/** Prototype "Browse the original publication" action (opens shrimp.news in a new tab). */
export function OriginalPublicationLink({ href }: { href: string }) {
  return (
    <a className="outline-action original-publication" href={href} target="_blank" rel="noopener noreferrer">
      Browse the original publication
    </a>
  );
}

export function Crumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  // Prototype breadcrumbs: links separated by plain " / " text.
  return (
    <p className="crumbs">
      <Link href="/">Shrimp.News</Link>
      {items.map((item) =>
        item.href ? (
          <Fragment key={item.label}>
            {" / "}
            <Link href={item.href}>{item.label}</Link>
          </Fragment>
        ) : (
          <Fragment key={item.label}>{` / ${item.label}`}</Fragment>
        ),
      )}
    </p>
  );
}

export function LanguageLinks({ en, te, language }: { en: string; te: string; language: GuideLanguage }) {
  return (
    <nav className="language-links" aria-label="Page language">
      <Link href={en} lang="en" aria-current={language === "en" ? "page" : undefined}>
        English
      </Link>
      <Link href={te} lang="te" aria-current={language === "te" ? "page" : undefined}>
        తెలుగు
      </Link>
    </nav>
  );
}

export function PageTitle({
  title,
  description,
  label,
  district = false,
  lang,
  children,
}: {
  title: string;
  description?: string;
  label?: string;
  district?: boolean;
  lang?: string;
  children?: ReactNode;
}) {
  return (
    <section className={district ? "page-title district-title" : "page-title"} lang={lang}>
      {label ? <p className="label">{label}</p> : null}
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {children}
    </section>
  );
}

export function Sponsor({
  title = "Tel-Aqua",
  href = "https://telaqua.in/",
  text,
}: {
  title?: string;
  href?: string;
  text?: string;
}) {
  // Reference layout: label, advertiser name, offer line, then a "View … offer" link.
  const advertiser = title.split("|")[0].trim();
  return (
    <aside className="sponsor" aria-labelledby="sponsor-label">
      <span className="sponsor-label" id="sponsor-label">
        Advertisement Space
      </span>
      <p className="advertiser-name">{advertiser}</p>
      {text ? <p>{text}</p> : null}
      <a className="outline-action" href={href} target="_blank" rel="noopener noreferrer">
        View {advertiser} offer
      </a>
    </aside>
  );
}

export function districtHref(district: District, language: GuideLanguage = "en") {
  return `/andhra-pradesh/${district.slug}${language === "te" ? "/te" : ""}`;
}

export function DistrictGrid({ covered }: { covered?: Set<string> } = {}) {
  return (
    <div className="district-grid">
      {DISTRICTS.map((district) =>
        covered && !covered.has(district.slug) ? (
          <div key={district.slug} className="district-link district-pending">
            {district.name}
            <small>Coverage pending</small>
          </div>
        ) : (
          <Link key={district.slug} className="district-link" href={districtHref(district)}>
            {district.name}
            <small>{district.blurb}</small>
            <span className="tile-arrow" aria-hidden="true">
              ›
            </span>
          </Link>
        ),
      )}
    </div>
  );
}

export function OutlineAction({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="outline-action" href={href}>
      {children}
    </Link>
  );
}
