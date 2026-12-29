import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WaterQualityPage } from "@/components/structure/guide-views";
import { WATER_QUALITY_KEYWORDS, WATER_QUALITY_TOPICS, articleMatchesKeywords, parseGuideLanguage } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
};

const findTopic = (slug: string) => WATER_QUALITY_TOPICS.find((topic) => topic.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = findTopic((await params).topic);
  return topic ? { title: `${topic.name} | Water Quality | Shrimp.News` } : {};
}

export default async function WaterQualityEntryPage({ params, searchParams }: Props) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const language = parseGuideLanguage((await searchParams).lang);
  // All water-quality stories; the page splits them into pH and dissolved-oxygen coverage.
  const coverage = (await getAllPublishedArticles()).filter((article) =>
    articleMatchesKeywords({ title: article.title, excerpt: "", content: "" }, WATER_QUALITY_KEYWORDS),
  );
  return <WaterQualityPage entry={topic} language={language} coverage={coverage} />;
}
