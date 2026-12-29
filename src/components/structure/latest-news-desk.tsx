"use client";

import { Fragment, useState, type ReactNode } from "react";
import { LatestNews } from "@/components/homepage/home-page";
import { Crumbs, PageTitle, SectionHead, articleDate } from "@/components/structure/page-parts";
import { DeskStory } from "@/components/structure/desk-story";
import { TelAquaInlineAd } from "@/components/layout/telaqua-ads";
import type { PublicArticle } from "@/lib/article-types";

/** Stories per page, as in the prototype's section desks. */
const PAGE_SIZE = 25;

/**
 * Prototype section page ("desk"): plain title (+ optional description), then
 * "Articles" with a lead story and a list (25 per page, Previous/Next) and a
 * side column (`side`) beside it.
 */
export function SectionDesk({
  title,
  description,
  articles,
  emptyText,
  side,
  sideLabel,
}: {
  title: string;
  description?: string;
  articles: PublicArticle[];
  emptyText: string;
  /** Content of the side column (e.g. Most read); omitted = single column. */
  side?: ReactNode;
  sideLabel?: string;
}) {
  const [page, setPage] = useState(1);
  const sorted = [...articles].sort((a, b) => articleDate(b).localeCompare(articleDate(a)));
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageItems = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const [lead, ...rest] = pageItems;

  const goTo = (next: number) => {
    setPage(next);
    document.getElementById("archive-list")?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <Crumbs items={[{ label: title }]} />
      <PageTitle title={title} description={description} />
      <div className={side ? "shrimp-desk shrimp-desk-flow" : "shrimp-desk shrimp-desk-flow shrimp-desk-single"} id="archive-list">
        {/* Heading above both columns, so the lead photo and the side card start on the same line. */}
        <SectionHead text="Articles" />
        {/* First in the markup so stories can widen below it on desktop; CSS puts it last on phones. */}
        {side ? (
          <aside className="shrimp-desk-side" aria-label={sideLabel}>
            {side}
          </aside>
        ) : null}
        <section className="shrimp-desk-main" aria-label="Articles">
          {lead ? (
            <>
              <DeskStory article={lead} lead />
              {rest.length ? (
                <div className="shrimp-desk-list">
                  {rest.map((article, index) => (
                    <Fragment key={article.id}>
                      <DeskStory article={article} />
                      {index === Math.floor(rest.length / 2) - 1 ? <TelAquaInlineAd /> : null}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p>{emptyText}</p>
          )}
          {pageCount > 1 ? (
            <nav className="archive-pagination" aria-label="Archive pages">
              {current > 1 ? (
                <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current - 1); }}>
                  Previous
                </a>
              ) : null}
              <span>
                Page {current} of {pageCount} · {sorted.length.toLocaleString("en-IN")} stories
              </span>
              {current < pageCount ? (
                <a className="outline-action" href="#archive-list" onClick={(event) => { event.preventDefault(); goTo(current + 1); }}>
                  Next
                </a>
              ) : null}
            </nav>
          ) : null}
        </section>
      </div>
    </>
  );
}

/** Latest News: the section desk with the 5 newest stories as "Latest news" beside it. */
export function LatestNewsDesk({
  title,
  description,
  articles,
  emptyText,
}: {
  title: string;
  /** Optional line under the title (none on Latest News). */
  description?: string;
  articles: PublicArticle[];
  emptyText: string;
}) {
  const newest = [...articles].sort((a, b) => articleDate(b).localeCompare(articleDate(a))).slice(0, 5);
  return (
    <SectionDesk
      title={title}
      description={description}
      articles={articles}
      emptyText={emptyText}
      sideLabel="Latest news"
      side={
        newest.length ? (
          <LatestNews stories={newest} title="Latest news" viewAllHref={null} label="Latest News" readMore={false} />
        ) : undefined
      }
    />
  );
}
