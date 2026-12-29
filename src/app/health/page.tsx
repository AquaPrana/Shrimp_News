import { CategoryArticlesView } from "@/components/articles/category-articles-view";
import { getAllPublishedArticles } from "@/lib/all-published-articles";
import { getPublishedArticles } from "@/lib/public-articles";
import { selectMostRead } from "@/components/structure/most-read";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HealthPage() {
  const articles = await getAllPublishedArticles({
    topic: "shrimp-health",
  });

  // Site-wide "Most read" stories for the side column (same choice as the homepage).
  const mostRead = selectMostRead(await getPublishedArticles({ limit: 100 }));

  return (
    <CategoryArticlesView
      eyebrowKey="healthEyebrow"
      titleKey="healthTitle"
      descriptionKey="healthDescription"
      bodyKey="healthBody"
      topic="shrimp-health"
      initialArticles={articles}
      mostRead={mostRead}
    />
  );
}
