import type { Metadata } from "next";
import { ArticlesPageClient } from "@/components/articles/articles-page-client";
import { normalizeArticleTopic } from "@/lib/public-articles-shared";
import { getAllArticleList, searchPublishedArticles } from "@/lib/public-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  searchParams: Promise<{ topic?: string; q?: string }>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: `${q?.trim() ? "Search" : "Latest News"} | Shrimp.News` };
}

export default async function ArticlesPage({ searchParams }: PageProps) {
  const { topic: topicParam, q: qParam } = await searchParams;
  const topic = normalizeArticleTopic(topicParam);
  const q = qParam?.trim() || null;
  const articles = q ? await searchPublishedArticles(q, { topic }) : await getAllArticleList({ topic });

  return (
    <ArticlesPageClient
      topicParam={topic}
      query={q}
      initialArticles={articles}
    />
  );
}
