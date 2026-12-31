import Link from "next/link";
import { articleDate, articleHref, dateLabel } from "@/components/structure/page-parts";
import type { PublicArticle } from "@/lib/article-types";
import { imageProps } from "@/lib/image-props";

/** One story row of the prototype's `shrimp-desk` (lead = large photo, others = thumbnail). */
export function DeskStory({ article, lead = false }: { article: PublicArticle; lead?: boolean }) {
  const href = articleHref(article);
  const date = articleDate(article);
  const image = article.featuredImageUrl;
  return (
    <article className={lead ? "shrimp-desk-story shrimp-desk-lead" : "shrimp-desk-story"} lang="en">
      {image ? (
        <Link className="shrimp-story-media" href={href} aria-label={`Read ${article.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={lead ? "shrimp-story-hero story-image" : "shrimp-story-thumbnail story-image"}
            {...imageProps(image, lead ? "(max-width: 820px) 100vw, 780px" : "210px")}
            alt={article.featuredImageAlt || article.title}
            loading={lead ? "eager" : "lazy"}
            fetchPriority={lead ? "high" : undefined}
            decoding="async"
          />
        </Link>
      ) : null}
      <div className="shrimp-story-detail">
        {date ? (
          <div className="shrimp-story-meta">
            <time dateTime={date}>{dateLabel(date)}</time>
          </div>
        ) : null}
        <h4>
          <Link href={href}>{article.title}</Link>
        </h4>
        {article.excerpt ? <p>{article.excerpt}</p> : null}
        <Link className="shrimp-read-more" href={href}>
          Read more<span className="visually-hidden"> {article.title}</span>
          <span aria-hidden="true"> →</span>
        </Link>
      </div>
    </article>
  );
}

