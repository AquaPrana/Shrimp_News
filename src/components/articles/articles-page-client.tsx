"use client";

import { Suspense } from "react";
import { SectionArchive } from "@/components/structure/section-archive";
import { LatestNewsDesk } from "@/components/structure/latest-news-desk";
import { useLanguage, type CopyKey } from "@/context/language-context";
import type { PublicArticle } from "@/lib/article-types";
import { normalizeArticleTopic } from "@/lib/public-articles-shared";

function ArticlesContent({
  topic,
  query,
  initialArticles,
}: {
  topic: string | null;
  query: string | null;
  initialArticles: PublicArticle[];
}) {
  const eyebrowKey: CopyKey | undefined = query
    ? undefined
    : topic === "india"
      ? "india"
      : topic === "global"
        ? "global"
        : undefined;

  const titleKey: CopyKey =
    topic === "india"
      ? "newsIndiaTitle"
      : topic === "global"
        ? "newsGlobalTitle"
        : "articlesTitle";

  const descriptionKey: CopyKey =
    topic === "india"
      ? "newsIndiaDescription"
      : topic === "global"
        ? "newsGlobalDescription"
        : "articlesDescription";

  const { t } = useLanguage();
  const isLatest = !query && topic !== "india" && topic !== "global";
  const title = query ? `Search results for “${query}”` : isLatest ? t("latestNews") : t(titleKey);

  if (isLatest) {
    return (
      <LatestNewsDesk
        title={title}
        articles={initialArticles}
        emptyText={t("noArticlesFound")}
      />
    );
  }

  return (
    <SectionArchive
      crumb={query ? "Search" : title}
      label={query ? "Search" : eyebrowKey ? t(eyebrowKey) : undefined}
      title={title}
      description={query ? "Matching articles from across Shrimp News." : isLatest ? "The latest published reporting from Shrimp.News across farming, markets and policy." : t(descriptionKey)}
      articles={initialArticles}
      keepOrder={Boolean(query)}
      originalHref={query || isLatest ? undefined : `https://www.shrimp.news/articles${topic ? `?topic=${topic}` : ""}`}
      detail={query ? "Best matches first" : "Newest first"}
      emptyText={query ? `No articles found for “${query}”.` : t("noArticlesFound")}
    />
  );
}

export function ArticlesPageClient({
  topicParam,
  query = null,
  initialArticles,
}: {
  topicParam: string | null;
  query?: string | null;
  initialArticles: PublicArticle[];
}) {
  const topic = normalizeArticleTopic(topicParam);

  return (
    <Suspense fallback={null}>
      <ArticlesContent
        topic={topic}
        query={query}
        initialArticles={initialArticles}
      />
    </Suspense>
  );
}
