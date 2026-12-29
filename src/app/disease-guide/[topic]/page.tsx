import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiseaseEntry } from "@/components/structure/guide-views";
import { DISEASE_TOPICS, articleMatchesKeywords, parseGuideLanguage } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
};

const findTopic = (slug: string) => DISEASE_TOPICS.find((topic) => topic.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = findTopic((await params).topic);
  if (!topic) return {};
  return {
    title: `${topic.name} | Shrimp.News`,
    alternates: { languages: { en: `/disease-guide/${topic.slug}`, te: `/disease-guide/${topic.slug}?lang=te` } },
  };
}

export default async function DiseaseEntryPage({ params, searchParams }: Props) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const language = parseGuideLanguage((await searchParams).lang);
  const related = (await getAllPublishedArticles())
    .filter((article) => articleMatchesKeywords(article, topic.keywords));
  return <DiseaseEntry topic={topic} language={language} related={related} />;
}
