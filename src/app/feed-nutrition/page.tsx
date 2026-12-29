import type { Metadata } from "next";
import { SectionDesk } from "@/components/structure/latest-news-desk";
import { MostReadPanel, selectMostRead } from "@/components/structure/most-read";
import { getPublishedArticles } from "@/lib/public-articles";
import { FEED_KEYWORDS, articleMatchesKeywords } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = { title: "Feed & Nutrition | Shrimp.News" };

/**
 * Feed & Nutrition section from the prototype. There is no Feed category in
 * the CMS yet, so this lists the site's stories that mention feed or nutrition.
 */
export default async function FeedNutritionPage() {
  const articles = (await getAllPublishedArticles()).filter((article) =>
    articleMatchesKeywords(article, FEED_KEYWORDS),
  );
  // Site-wide "Most read" stories for the side column (same choice as the homepage).
  const mostRead = selectMostRead(await getPublishedArticles({ limit: 100 }));
  return (
    <SectionDesk
      title="Feed & Nutrition"
      description="Feeding practices, feed performance, nutrition and feed costs."
      articles={articles}
      emptyText="There are no articles in this section yet."
      sideLabel="Most read"
      side={mostRead.length ? <MostReadPanel stories={mostRead} /> : undefined}
    />
  );
}
