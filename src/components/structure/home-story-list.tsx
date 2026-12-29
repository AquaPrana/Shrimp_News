"use client";

import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { DISTRICTS, articleMatchesKeywords } from "@/data/shrimp-structure";
import type { PublicArticle } from "@/lib/article-types";
import { getCategoryLabel } from "@/lib/article-formatting";
import { formatArticleDate } from "@/lib/format-date";
import { baseSlug } from "@/lib/public-articles-shared";

/** Compact homepage list (PDF p. 3 "Latest"): thumbnail, headline, section · date. */
export function HomeStoryList({
  title,
  articles,
  viewAllHref,
}: {
  title: string;
  articles: PublicArticle[];
  viewAllHref?: string;
}) {
  const { language } = useLanguage();

  return (
    <section className="mt-8 border-t-2 border-[#13233A] pt-3">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-xl font-bold text-[#13233A]">{title}</h2>
        {viewAllHref ? (
          <Link href={viewAllHref} className="text-xs font-semibold text-[#A8321F] hover:underline">
            View all
          </Link>
        ) : null}
      </div>

      {articles.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No stories yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-200">
          {articles.map((article) => {
            const district = DISTRICTS.find((item) => articleMatchesKeywords(article, item.keywords));
            return (
              <li key={article.id}>
                <Link href={`/articles/${baseSlug(article.slug)}`} className="group flex items-start gap-3 py-3">
                  <span className="block h-12 w-16 shrink-0 overflow-hidden bg-[#F3E3DC]">
                    {article.featuredImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={article.featuredImageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="article-title block text-[15px] font-semibold leading-snug text-slate-900 group-hover:underline">
                      {article.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {getCategoryLabel(article.category, language)}
                      {district ? ` · ${district.name}` : ""} ·{" "}
                      {formatArticleDate(article.publishedAt || article.createdAt, language)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
