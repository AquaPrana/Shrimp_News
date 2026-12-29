"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { OfferTicker } from "@/components/layout/offer-ticker";
import { goHomeTop, goToHomeSection } from "@/components/layout/go-home-top";
import { useLanguage, type Language } from "@/context/language-context";
import { Byline, storyRows } from "@/components/structure/page-parts";
import { DISTRICTS, FISHERY_NEWS_URL, SECTION_NAV, TRENDING_LINKS } from "@/data/shrimp-structure";
import type { PublicArticle } from "@/lib/article-types";
import { useUi } from "@/hooks/use-ui";
import { LANGUAGE_SWITCHER_ENABLED } from "@/data/site-settings";

const goToNewsletter = goToHomeSection("newsletter");


function SectionLinks() {
  const ui = useUi();
  return (
    <>
      {SECTION_NAV.map((section) => (
        <Link key={section.href} href={section.href}>
          {ui(section.label)}
        </Link>
      ))}
    </>
  );
}

type SearchMatch = { key: string; title: string; meta?: string; href: string; author?: string | null };

/** Topic shortcuts the prototype adds to story matches (species, districts, guides). */
const SEARCH_ROUTES: SearchMatch[] = [
  { key: "vannamei", title: "Vannamei", href: "/articles?q=Vannamei" },
  { key: "tiger-shrimp", title: "Tiger shrimp", href: "/articles?q=Tiger%20shrimp" },
  ...DISTRICTS.map((district) => ({ key: district.slug, title: district.name, href: `/andhra-pradesh/${district.slug}` })),
  { key: "disease-guide", title: "Disease Guide", href: "/disease-guide" },
  { key: "water-quality", title: "Water Quality", href: "/water-quality" },
];

/** Masthead search: matching stories and topics listed under the field, as in the prototype. */
function MastheadSearch() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchMatch[] | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const ui = useUi();

  useEffect(() => {
    // Keep the field in step with /articles?q=… when the reader lands on results.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    // Results close when the reader clicks elsewhere.
    const close = (event: globalThis.MouseEvent) => {
      if (!formRef.current?.contains(event.target as Node)) setResults(null);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const terms = trimmed.split(/\s+/);
    const matchesTitle = (title: string) => terms.every((term) => title.toLowerCase().includes(term));
    let stories: PublicArticle[] = [];
    try {
      const response = await fetch(`/api/articles?q=${encodeURIComponent(query.trim())}&limit=60`);
      const body = (await response.json().catch(() => null)) as { articles?: PublicArticle[]; data?: PublicArticle[] } | null;
      stories = body?.articles ?? body?.data ?? [];
    } catch {
      stories = [];
    }
    const ranked = [...stories].sort((a, b) => Number(matchesTitle(b.title)) - Number(matchesTitle(a.title)));
    const rows: SearchMatch[] = storyRows(ranked).map((row) => ({ ...row, href: row.href ?? "/articles" }));
    setResults(rows.concat(SEARCH_ROUTES.filter((route) => matchesTitle(route.title))).slice(0, 20));
  }

  return (
    <form
      ref={formRef}
      className="publication-search masthead-search"
      id="publication-search"
      role="search"
      aria-label={`${ui("Search")} Shrimp.News`}
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setResults(null);
          document.getElementById("publication-query")?.focus();
        }
      }}
    >
      <label className="sr-search" htmlFor="publication-query">
        {ui("Search")} Shrimp.News
      </label>
      <div className="search-controls">
        <input
          id="publication-query"
          type="search"
          required
          placeholder={ui("Search stories")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit">{ui("Search")}</button>
      </div>
      <div className="search-results" aria-live="polite">
        {results === null ? null : results.length ? (
          <ul className="story-list">
            {results.map((item) => (
              <li key={item.key}>
                <Link className="row-copy" href={item.href} onClick={() => setResults(null)}>
                  <span>{item.title}</span>
                  {item.meta ? <span className="row-meta">{item.meta}</span> : null}
                </Link>
                <Byline author={item.author} compact readMoreHref={item.href} />
              </li>
            ))}
          </ul>
        ) : (
          <p>{ui("No matching stories or topics.")}</p>
        )}
      </div>
    </form>
  );
}

const LANGUAGE_OPTIONS: { code: Language; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "hi", label: "HI", name: "हिन्दी" },
  { code: "te", label: "TE", name: "తెలుగు" },
];

function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const ui = useUi();
  const current = LANGUAGE_OPTIONS.find((option) => option.code === language) ?? LANGUAGE_OPTIONS[0];

  function choose(nextLanguage: Language, event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setLanguage(nextLanguage);
    event.currentTarget.closest("details")?.removeAttribute("open");
  }

  return (
    <details className="publication-languages" data-no-translate>
      <summary aria-label={`${ui("Language")}: ${current.name}`}>{current.label}</summary>
      <ul className="publication-language-menu">
        {LANGUAGE_OPTIONS.map((option) => (
          <li key={option.code}>
            <a
              href={option.code === "en" ? "?" : `?lang=${option.code}`}
              lang={option.code}
              aria-current={option.code === language ? "true" : undefined}
              onClick={(event) => choose(option.code, event)}
            >
              {option.name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Header structure from the Shrimp.News prototype (utility bar, masthead, sections). */
export function SiteHeader() {
  const ui = useUi();
  return (
    <header className="site-head" id="publication-top">
      <div className="utility editorial-utility">
        <nav className="trending" aria-label={ui("Trending")}>
          <strong>{ui("Trending")}</strong>
          <div className="trending-links">
            {TRENDING_LINKS.map((topic) => (
              <Link key={topic.href} href={topic.href} title={ui(topic.label)}>
                <span>{ui(topic.label)}</span>
              </Link>
            ))}
          </div>
        </nav>
        <div className="utility-publication">
          <Link className="utility-reader-link" href="/#newsletter" onClick={goToNewsletter}>
            {ui("Newsletter")}
          </Link>
          {LANGUAGE_SWITCHER_ENABLED ? <LanguageSwitcher /> : null}
          <a className="switcher" href={FISHERY_NEWS_URL} data-no-translate>
            Fishery.News →
          </a>
        </div>
      </div>

      <div className="masthead">
        <div className="masthead-brand">
          <Link className="wordmark publication-logo" href="/" scroll aria-label="Shrimp.News home" onClick={goHomeTop}>
            <Image
              src="/images/shrimp-news-logo.png"
              alt="Shrimp.News"
              width={210}
              height={95}
              priority
              style={{ position: "static", width: "100%", height: "100%", objectFit: "contain", objectPosition: "left center" }}
            />
          </Link>
        </div>
        <Suspense fallback={null}>
          <MastheadSearch />
        </Suspense>
        <nav className="primary wide-sections" aria-label="Publication sections">
          <SectionLinks />
        </nav>
      </div>

      <details className="mobile-sections">
        <summary>{ui("Sections")}</summary>
        <nav className="primary" aria-label="Publication sections">
          <SectionLinks />
        </nav>
      </details>

      <OfferTicker />
    </header>
  );
}
