import type { Metadata } from "next";
import { DiseaseGuideIndex } from "@/components/structure/guide-views";
import { DISEASE_TOPICS, articleMatchesKeywords, parseGuideLanguage } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Disease Guide | Shrimp.News",
  alternates: { languages: { en: "/disease-guide", te: "/disease-guide?lang=te" } },
};

export default async function DiseaseGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const language = parseGuideLanguage((await searchParams).lang);
  // Published coverage: the site's health articles and stories about guide diseases.
  const diseaseKeywords = DISEASE_TOPICS.flatMap((topic) => topic.keywords);
  const coverage = (await getAllPublishedArticles())
    .filter(
      (article) =>
        article.category === "Shrimp Health" ||
        articleMatchesKeywords({ title: article.title, excerpt: "", content: "" }, diseaseKeywords),
    );
  return <DiseaseGuideIndex language={language} coverage={coverage} />;
}
