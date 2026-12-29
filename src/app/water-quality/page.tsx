import type { Metadata } from "next";
import { WaterQualityPage } from "@/components/structure/guide-views";
import { WATER_QUALITY_KEYWORDS, articleMatchesKeywords, parseGuideLanguage } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Water Quality | Shrimp.News",
  alternates: { languages: { en: "/water-quality", te: "/water-quality?lang=te" } },
};

export default async function WaterQualityIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const language = parseGuideLanguage((await searchParams).lang);
  // Published coverage: the site's articles whose titles are about pond water.
  const coverage = (await getAllPublishedArticles())
    .filter((article) =>
      articleMatchesKeywords({ title: article.title, excerpt: "", content: "" }, WATER_QUALITY_KEYWORDS),
    );
  return <WaterQualityPage language={language} coverage={coverage} />;
}
