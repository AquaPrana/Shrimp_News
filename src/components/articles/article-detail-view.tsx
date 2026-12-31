"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { ArticleContentBody } from "@/components/articles/article-content-body";
import { NewsletterSection } from "@/components/homepage/newsletter-section";
import {
  Crumbs,
  SectionHead,
  StoryCredit,
  StoryList,
  districtHref,
  storyRows,
} from "@/components/structure/page-parts";
import {
  DISTRICTS,
  SECTION_NAV,
  articleMatchesKeywords,
  sectionForCategory,
} from "@/data/shrimp-structure";
import type { PublicArticle } from "@/lib/article-types";
import { trackEvent } from "@/lib/analytics";
import { imageProps } from "@/lib/image-props";

type ArticleDetailViewProps = {
  slug: string;
  initialArticle: PublicArticle;
  initialRelated: PublicArticle[];
  customBody?: ReactNode;
  hideDefaultHeader?: boolean;
};

export function ArticleDetailView({
  initialArticle,
  initialRelated,
  customBody,
  hideDefaultHeader = false,
}: ArticleDetailViewProps) {
  const article = initialArticle;
  const related = initialRelated;

  useEffect(() => {
    trackEvent("article_view", {
      article_id: article.id,
      article_title: article.title,
      category: article.category,
      publication_date: article.publishedAt || article.createdAt,
    });
  }, [article.id, article.title, article.category, article.publishedAt, article.createdAt]);

  const section = sectionForCategory(article.category);
  const sectionLink = SECTION_NAV.find((item) => item.label === section);
  const district = DISTRICTS.find((item) => articleMatchesKeywords(article, item.keywords));

  // Article structure from the Shrimp.News prototype (`articlePage`); content unchanged.
  return (
    <article className="article-column">
      <Crumbs items={[{ label: section, href: sectionLink?.href }]} />
      {!hideDefaultHeader ? (
        <>
          <div className="article-heading" lang="en">
            <p className="label">{section}</p>
            <h2>{article.title}</h2>
            {article.excerpt ? <p className="deck">{article.excerpt}</p> : null}
            <StoryCredit article={article} full />
          </div>
          <div className="article-tags" aria-label="Story tags">
            {sectionLink ? <Link href={sectionLink.href}>{section} →</Link> : null}
            {district ? <Link href={districtHref(district)}>{district.name} →</Link> : null}
          </div>
          {article.featuredImageUrl ? (
            <figure className="article-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="article-image story-image"
                {...imageProps(article.featuredImageUrl, "(max-width: 940px) 100vw, 900px")}
                fetchPriority="high"
                alt={article.featuredImageAlt || article.title}
                loading="eager"
                decoding="async"
              />
            </figure>
          ) : null}
        </>
      ) : null}

      <section className="article-copy" id="article-body" lang="en">
        {customBody ? customBody : <ArticleContentBody content={article.content} />}
      </section>

      {related.length > 0 ? (
        <section className="rule-section">
          <SectionHead text="Related Articles" />
          <StoryList archive items={storyRows(related.slice(0, 3))} />
        </section>
      ) : null}

      <NewsletterSection />
    </article>
  );
}
