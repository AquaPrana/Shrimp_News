import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryArticlesView } from "@/components/articles/category-articles-view";
import { getAllPublishedArticles } from "@/lib/all-published-articles";
import { getPublishedArticles } from "@/lib/public-articles";
import { selectMostRead } from "@/components/structure/most-read";

export const metadata: Metadata = { title: "Technology | Shrimp.News" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  searchParams: Promise<{ topic?: string }>;
};

/**
 * Technology stories, as grouped in the prototype: the Technology & Equipment
 * and Research & Innovations categories, plus stories whose headline is about
 * technology (AI, IoT, sensors, innovation, shell-waste science, ...).
 */
const TECHNOLOGY_HEADLINE =
  /\b(technology|technologies|technological|innovation|innovations|innovative|iot|ai|artificial intelligence|sensors?|automation|automated|digital|smart|smarter|drones?|biotech(?:nology)?|shell waste|shrimp shells|chitosan|scientists?)\b/i;
const TECHNOLOGY_CATEGORIES = new Set(["Technology & Equipment", "Research & Innovations"]);

async function TechnologyArticles({ topic }: { topic: string }) {
  const articles =
    topic === "research"
      ? await getAllPublishedArticles({ topic })
      : (await getAllPublishedArticles()).filter(
          (article) => TECHNOLOGY_CATEGORIES.has(article.category) || TECHNOLOGY_HEADLINE.test(article.title),
        );

  // Site-wide "Most read" stories for the side column (same choice as the homepage).
  const mostRead = selectMostRead(await getPublishedArticles({ limit: 100 }));

  return (
    <CategoryArticlesView
      eyebrowKey="techEyebrow"
      titleKey="techTitle"
      descriptionKey="techDescription"
      bodyKey="techBody"
      title="Technology"
      description="Equipment, sensors, automation and practical technology for shrimp farms."
      originalHref="https://www.shrimp.news/technology"
      topic={topic}
      initialArticles={articles}
      mostRead={mostRead}
    />
  );
}

export default async function TechnologyPage({ searchParams }: PageProps) {
  const { topic: topicParam } = await searchParams;
  const topic = topicParam === "research" ? "research" : "technology";

  return (
    <Suspense fallback={null}>
      <TechnologyArticles topic={topic} />
    </Suspense>
  );
}
