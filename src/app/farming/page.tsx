import type { Metadata } from "next";
import { CategoryArticlesView } from "@/components/articles/category-articles-view";
import { getAllPublishedArticles } from "@/lib/all-published-articles";
import { getPublishedArticles } from "@/lib/public-articles";
import { selectMostRead } from "@/components/structure/most-read";

export const metadata: Metadata = { title: "Farming | Shrimp.News" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FarmingPage() {
  const articles = await getAllPublishedArticles({
    topic: "shrimp-farming",
  });

  // Site-wide "Most read" stories for the side column (same choice as the homepage).
  const mostRead = selectMostRead(await getPublishedArticles({ limit: 100 }));

  return (
    <CategoryArticlesView
      eyebrowKey="farmingEyebrow"
      titleKey="farmingPageTitle"
      descriptionKey="farmingPageDescription"
      bodyKey="farmingBody"
      title="Farming"
      description="Pond preparation, seed, stocking and day-to-day farm management."
      originalHref="https://www.shrimp.news/farming"
      topic="shrimp-farming"
      initialArticles={articles}
      mostRead={mostRead}
    />
  );
}
