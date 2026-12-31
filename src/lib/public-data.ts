import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";
import type { PublicArticle } from "@/lib/article-types";
import type { PublicEvent } from "@/lib/event-types";
import { fallbackPublishedEvents, queryPublishedEvents } from "@/lib/events";
import { logDatabaseError } from "@/lib/prisma";
import {
  baseSlug,
  queryPublishedArticleBySlug,
  queryPublishedArticles,
  searchArticles,
} from "@/lib/public-articles";
import { getTickerPayloadFromDatabase } from "@/lib/ticker";

/**
 * Public pages read the database through this cache, so a visitor does not wait for it on every
 * click. Entries are refreshed in the background after a minute, and at once when an article,
 * event or ticker item is saved in the admin area (`refreshPublicData`). A failed query is never
 * stored: the last good copy keeps being served.
 */
const REFRESH_SECONDS = 60;
type Tag = "public-articles" | "public-events" | "public-ticker";

/** Call after any admin change to the given content. */
export function refreshPublicData(tag: Tag) {
  revalidateTag(tag, { expire: 0 });
}

type ListOptions = Omit<NonNullable<Parameters<typeof queryPublishedArticles>[0]>, "q">;

/** List pages show title, summary and photo only; the article text would make them many times larger. */
export function withoutContent(articles: PublicArticle[]): PublicArticle[] {
  return articles.map((article) => ({ ...article, content: "" }));
}

const articleOptions = { revalidate: REFRESH_SECONDS, tags: ["public-articles" satisfies Tag] };
const cachedFullList = unstable_cache((options: ListOptions) => queryPublishedArticles(options), ["public-articles-full"], articleOptions);
const cachedList = unstable_cache(async (options: ListOptions) => withoutContent(await queryPublishedArticles(options)), ["public-articles-list"], articleOptions);
const cachedArticle = unstable_cache((slug: string) => queryPublishedArticleBySlug(slug), ["public-article"], articleOptions);

/** Largest page the article query allows per request (see article-pagination.ts). */
const PAGE_LIMIT = 100;
/** Safety stop: 50 pages × 100 = 5,000 articles. */
const MAX_PAGES = 50;

async function readAll(read: (options: ListOptions) => Promise<PublicArticle[]>, options: ListOptions) {
  const all = new Map<string, PublicArticle>();
  try {
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const batch = await read({ ...options, limit: PAGE_LIMIT, page });
      for (const article of batch) {
        const key = article.slug || String(article.id);
        if (!all.has(key)) all.set(key, article);
      }
      if (batch.length < PAGE_LIMIT) break;
    }
  } catch (error) {
    logDatabaseError("public-articles.list", error);
  }
  return [...all.values()];
}

/** Published articles for lists, without the article text. */
export async function getArticleList(options: ListOptions = {}): Promise<PublicArticle[]> {
  try {
    return await cachedList(options);
  } catch (error) {
    logDatabaseError("public-articles.list", error);
    return [];
  }
}

/** Every published article for archive pages, without the article text. */
export const getAllArticleList = (options: Omit<ListOptions, "limit" | "page"> = {}) => readAll(cachedList, options);

/** Every published article including its text, for server-side keyword matching. */
export const getAllArticlesWithContent = (options: Omit<ListOptions, "limit" | "page"> = {}) => readAll(cachedFullList, options);

/** Same results as the article API, from the cache. Throws when the database has never answered. */
export function getArticlePage(options: ListOptions): Promise<PublicArticle[]> {
  return cachedFullList(options);
}

/** Search in titles, categories, summaries and article text; the results carry no article text. */
export async function searchPublishedArticles(query: string, options: Omit<ListOptions, "limit" | "page"> = {}) {
  return withoutContent(searchArticles(await getAllArticlesWithContent(options), query));
}

export async function getArticle(slug: string): Promise<PublicArticle | null> {
  try {
    // The newest articles are already in the list, so opening one needs no query of its own.
    const newest = await cachedFullList({ limit: PAGE_LIMIT, page: 1 });
    return newest.find((article) => article.slug === slug) ?? (await cachedArticle(slug));
  } catch (error) {
    logDatabaseError("public-articles.get", error);
    return null;
  }
}

/** Newest stories of the same category, for "Related Articles". */
export async function getRelatedArticles(article: PublicArticle, limit = 3): Promise<PublicArticle[]> {
  const related = await getArticleList({ category: article.category, limit: limit + 1 });
  return related.filter((candidate) => baseSlug(candidate.slug) !== baseSlug(article.slug)).slice(0, limit);
}

const cachedEvents = unstable_cache(() => queryPublishedEvents(), ["public-events"], {
  revalidate: REFRESH_SECONDS,
  tags: ["public-events" satisfies Tag],
});

export async function getEvents(): Promise<PublicEvent[]> {
  try {
    return await cachedEvents();
  } catch (error) {
    logDatabaseError("events.public", error);
    return fallbackPublishedEvents();
  }
}

const cachedTicker = unstable_cache(
  async () => {
    const payload = await getTickerPayloadFromDatabase();
    if (!payload) throw new Error("The ticker is unavailable.");
    return payload;
  },
  ["public-ticker"],
  { revalidate: REFRESH_SECONDS, tags: ["public-ticker" satisfies Tag] },
);

export async function getTicker() {
  try {
    return await cachedTicker();
  } catch {
    return null; // Already logged by getTickerPayloadFromDatabase.
  }
}
