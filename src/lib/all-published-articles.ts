import type { PublicArticle } from "@/lib/article-types";
import { getPublishedArticles } from "@/lib/public-articles";

/** Largest page the article query allows per request (see article-pagination.ts). */
const PAGE_LIMIT = 100;
/** Safety stop: 50 pages × 100 = 5,000 articles. */
const MAX_PAGES = 50;

type Options = Omit<Parameters<typeof getPublishedArticles>[0] & object, "limit" | "page">;

/**
 * Every published article for archive and listing pages.
 * A single getPublishedArticles call returns at most 100 articles, so asking
 * for "limit: 300" silently stopped at 100; this reads page after page until
 * the last one, so older articles are not left out of the archives.
 */
export async function getAllPublishedArticles(options: Options = {}): Promise<PublicArticle[]> {
  const all: PublicArticle[] = [];
  const seen = new Set<string>();
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await getPublishedArticles({ ...options, limit: PAGE_LIMIT, page });
    for (const article of batch) {
      const key = article.slug || String(article.id);
      if (!seen.has(key)) {
        seen.add(key);
        all.push(article);
      }
    }
    if (batch.length < PAGE_LIMIT) break;
  }
  return all;
}
