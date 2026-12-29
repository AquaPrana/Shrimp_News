import type { Metadata } from "next";
import { CategoryArticlesView } from "@/components/articles/category-articles-view";
import { getAllPublishedArticles } from "@/lib/all-published-articles";
import { getPublishedArticles } from "@/lib/public-articles";
import { sectionForCategory } from "@/data/shrimp-structure";
import { selectMostRead } from "@/components/structure/most-read";

export const metadata: Metadata = { title: "Markets | Shrimp.News" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MarketsIndustryPage() {
  // Every story the site labels "Markets": Markets & Industry, Shrimp Prices and
  // Domestic Consumption, so the older price and consumption stories are listed too.
  const articles = (await getAllPublishedArticles()).filter(
    (article) => sectionForCategory(article.category) === "Markets",
  );

  // Site-wide "Most read" stories for the side column (same choice as the homepage).
  const mostRead = selectMostRead(await getPublishedArticles({ limit: 100 }));

  return (
    <CategoryArticlesView
      eyebrowKey="marketsEyebrow"
      titleKey="marketsPageTitle"
      descriptionKey="marketsPageDescription"
      bodyKey="marketsBody"
      title="Markets"
      description="Farm-gate prices, trade, processing and domestic and export demand."
      originalHref="https://www.shrimp.news/markets-industry"
      topic="markets-industry"
      initialArticles={articles}
      mostRead={mostRead}
    />
  );
}
