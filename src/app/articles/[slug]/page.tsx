import { notFound } from "next/navigation";
import { ArticleDetailView } from "@/components/articles/article-detail-view";
import { BudgetToPondFeatureArticle } from "@/components/articles/budget-to-pond-feature-article";
import { baseSlug } from "@/lib/public-articles";
import { getArticle, getRelatedArticles } from "@/lib/public-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const normalizedSlug = baseSlug(slug);
  const isBudgetToPond = normalizedSlug === "from-budget-to-pond";

  const article = await getArticle(normalizedSlug);
  if (!article) notFound();

  if (isBudgetToPond) {
    const related = await getRelatedArticles(article, 3);

    return (
      <ArticleDetailView
        slug={normalizedSlug}
        initialArticle={article}
        initialRelated={related}
        customBody={<BudgetToPondFeatureArticle />}
        hideDefaultHeader
      />
    );
  }

  if (!article) {
    notFound();
  }

  const related = await getRelatedArticles(article, 3);

  return (
    <ArticleDetailView
      slug={normalizedSlug}
      initialArticle={article}
      initialRelated={related}
    />
  );
}
