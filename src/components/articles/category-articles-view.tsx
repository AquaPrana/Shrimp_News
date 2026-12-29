"use client";

import { SectionDesk } from "@/components/structure/latest-news-desk";
import { MostReadPanel } from "@/components/structure/most-read";
import { useLanguage, type CopyKey } from "@/context/language-context";
import type { PublicArticle } from "@/lib/article-types";

/**
 * Section page in the prototype's desk layout (Articles + Most read). `title` and `description`
 * set the prototype header (e.g. "Farming"); without them the translated
 * page copy is used.
 */
export function CategoryArticlesView({
  titleKey,
  descriptionKey,
  title,
  description,
  initialArticles,
  mostRead = [],
}: {
  eyebrowKey: CopyKey;
  titleKey: CopyKey;
  descriptionKey: CopyKey;
  bodyKey: CopyKey;
  topic: string;
  title?: string;
  description?: string;
  originalHref?: string;
  initialArticles: PublicArticle[];
  /** Site-wide "Most read" stories for the side column. */
  mostRead?: PublicArticle[];
}) {
  const { t } = useLanguage();
  const heading = title || t(titleKey);

  return (
    <SectionDesk
      title={heading}
      description={description || t(descriptionKey)}
      articles={initialArticles}
      emptyText={t("noArticlesFound")}
      sideLabel="Most read"
      side={mostRead.length ? <MostReadPanel stories={mostRead} /> : undefined}
    />
  );
}
