"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  Crumbs,
  PageTitle,
  SectionHead,
  StoryList,
  articleDate,
  articleHref,
  storyRows,
} from "@/components/structure/page-parts";
import type { PublicArticle } from "@/lib/article-types";

/** Stories per archive page, as in the prototype (`sectionPage`). */
const PAGE_SIZE = 24;

/**
 * Section archive structure from the Shrimp.News prototype (`sectionPage`):
 * crumbs, "Section archive" header, featured article, then
 * "Articles · Newest first" with 24 stories per page.
 * Articles always come from the site's own data.
 */
export function SectionArchive({
  crumb,
  label = "Section archive",
  title,
  description,
  body,
  articles,
  emptyText,
  keepOrder = false,
  detail = "Newest first",
  feature = true,
  originalHref,
  crumbs,
  intro,
}: {
  crumb: string;
  /** Full breadcrumb trail; defaults to just `crumb`. */
  crumbs?: { label: string; href?: string }[];
  /** Extra content between the header and the featured article (e.g. guide links). */
  intro?: ReactNode;
  label?: string;
  title: string;
  description?: string;
  body?: string;
  articles: PublicArticle[];
  emptyText: string;
  /** Keep the given order (search results are ranked by relevance). */
  keepOrder?: boolean;
  detail?: string;
  /** Show the newest story as the prototype's "Featured article". */
  feature?: boolean;
  /** "Browse the original publication" link under the list, as in the prototype. */
  originalHref?: string;
}) {
  const [page, setPage] = useState(1);
  const sorted = keepOrder
    ? articles
    : [...articles].sort((a, b) => articleDate(b).localeCompare(articleDate(a)));
  // The prototype features the newest story that has a photo.
  const featured = feature && !keepOrder ? sorted.find((article) => article.featuredImageUrl) : undefined;
  const listed = featured ? sorted.filter((article) => article !== featured) : sorted;
  const pageCount = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageItems = listed.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const paragraphs = (body || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const goTo = (next: number) => {
    setPage(next);
    document.getElementById("archive-list")?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <Crumbs items={crumbs ?? [{ label: crumb }]} />
      <PageTitle district label={label} title={title} description={description}>
        {paragraphs.map((paragraph, index) => (
          <p key={index} style={{ marginTop: 8, whiteSpace: "pre-line" }}>
            {paragraph}
          </p>
        ))}
      </PageTitle>
      {intro}
      {featured ? (
        <article className="archive-feature">
          <Link href={articleHref(featured)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="archive-media story-image"
              src={featured.featuredImageUrl ?? undefined}
              alt={featured.featuredImageAlt || featured.title}
              loading="lazy"
              decoding="async"
            />
          </Link>
          <div>
            <p className="label">Featured article</p>
            <h3>
              <Link className="text-link" href={articleHref(featured)}>
                {featured.title}
              </Link>
            </h3>
            {featured.excerpt ? <p>{featured.excerpt}</p> : null}
          </div>
        </article>
      ) : null}
      <section className="rule-section" id="archive-list">
        <SectionHead text="Articles" detail={detail} />
        {listed.length ? (
          <StoryList archive items={storyRows(pageItems)} />
        ) : (
          <p>{keepOrder ? emptyText : "No matching coverage in this collection."}</p>
        )}
        {pageCount > 1 ? (
          <nav className="archive-pagination" aria-label="Archive pages">
            {current > 1 ? (
              <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current - 1); }}>
                Previous
              </a>
            ) : null}
            <span>
              Page {current} of {pageCount} · {listed.length.toLocaleString("en-IN")} stories
            </span>
            {current < pageCount ? (
              <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current + 1); }}>
                Next
              </a>
            ) : null}
          </nav>
        ) : null}
        {originalHref ? (
          <Link className="outline-action" href="/articles#archive-list">
            Browse all Shrimp.News articles
          </Link>
        ) : null}
      </section>
    </>
  );
}

/**
 * Paged archive rows (`pagedStories` in the reference): 24 stories per page
 * with Previous/Next and a "Page x of y · n stories" summary.
 */
export function PagedStories({ articles, currentAuthor }: { articles: PublicArticle[]; currentAuthor?: string }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(articles.length / PAGE_SIZE);
  if (!pageCount) return <p>No matching coverage in this collection.</p>;
  const current = Math.min(page, pageCount);
  const rows = storyRows(articles.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)).map((row) => ({
    ...row,
    linkAuthor: !currentAuthor || row.author !== currentAuthor,
  }));
  const goTo = (next: number) => {
    setPage(next);
    document.getElementById("archive-list")?.scrollIntoView({ block: "start" });
  };
  return (
    <>
      <StoryList archive items={rows} />
      {pageCount > 1 ? (
        <nav className="archive-pagination" aria-label="Archive pages">
          {current > 1 ? (
            <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current - 1); }}>
              Previous
            </a>
          ) : null}
          <span>
            Page {current} of {pageCount} · {articles.length.toLocaleString("en-IN")} stories
          </span>
          {current < pageCount ? (
            <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current + 1); }}>
              Next
            </a>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
