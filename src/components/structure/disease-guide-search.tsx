"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SectionHead, StoryList, type StoryRow } from "@/components/structure/page-parts";

export type GuideSearchTopic = { slug: string; label: string; href: string; keywords: string[] };

const normalise = (value: string) => value.toLowerCase().normalize("NFKD").replace(/\s+/g, " ").trim();

/** Disease Guide index: a search box that filters the guide entries and the published coverage. */
export function DiseaseGuideSearch({
  topics,
  coverage,
  language,
  labels,
}: {
  topics: GuideSearchTopic[];
  coverage: StoryRow[];
  language: string;
  labels: { browse: string; coverage: string };
}) {
  const [query, setQuery] = useState("");
  const q = normalise(query);

  const { matchedTopics, matchedRows } = useMemo(() => {
    if (!q) return { matchedTopics: topics, matchedRows: coverage };
    const terms = q.split(" ");
    const hit = (text: string) => terms.every((term) => text.includes(term));
    const matchedTopics = topics.filter((topic) => hit(normalise([topic.label, ...topic.keywords].join(" "))));
    // A story matches the typed words, or a disease the typed words picked out.
    const topicWords = matchedTopics.flatMap((topic) => topic.keywords.map(normalise));
    const matchedRows = coverage.filter((row) => {
      const text = normalise(`${row.title} ${row.meta ?? ""}`);
      return hit(text) || topicWords.some((word) => word && text.includes(word));
    });
    return { matchedTopics, matchedRows };
  }, [q, topics, coverage]);

  return (
    <>
      <section className="rule-section" lang={language}>
        <div className="section-head guide-search-head">
          <h3>{labels.browse}</h3>
          <form className="guide-search" role="search" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="guide-search-input" className="sr-only">
              Search the Disease Guide
            </label>
            <input
              id="guide-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search diseases or articles…"
              autoComplete="off"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")}>
                Clear
              </button>
            ) : null}
          </form>
        </div>
        {q ? (
          <p className="guide-search-count" aria-live="polite">
            {matchedTopics.length} {matchedTopics.length === 1 ? "disease" : "diseases"} and {matchedRows.length}{" "}
            {matchedRows.length === 1 ? "article" : "articles"} match “{query.trim()}”.
          </p>
        ) : null}
        {matchedTopics.length ? (
          <div className="guide-grid">
            {matchedTopics.map((topic) => (
              <Link key={topic.slug} className="guide-link" href={topic.href}>
                {topic.label}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="guide-search-empty">No disease in the guide matches your search.</p>
        )}
      </section>
      <section className="rule-section">
        <SectionHead text={labels.coverage} />
        <div lang="en">
          {matchedRows.length ? (
            <StoryList archive items={matchedRows} />
          ) : (
            <p className="guide-search-empty">No published articles match your search.</p>
          )}
        </div>
      </section>
    </>
  );
}
