import { HomePage } from "@/components/homepage/home-page";
import { getArticle, getArticleList, getEvents } from "@/lib/public-data";
import { selectRecentHomepageArticles } from "@/lib/featured-homepage-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  // All language fields are returned; client selects via LanguageProvider.
  const [list, events] = await Promise.all([getArticleList({ limit: 100 }), getEvents()]);
  // The lead story names its district, which is found in the article text.
  const leadSlug = selectRecentHomepageArticles(list, 1)[0]?.slug;
  const lead = leadSlug ? await getArticle(leadSlug) : null;
  const articles = lead ? list.map((article) => (article.id === lead.id ? lead : article)) : list;

  return (
    <HomePage
      initialArticles={articles}
      initialEvents={events}
    />
  );
}
