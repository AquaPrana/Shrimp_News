import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SectionHead, articleDate, authorSlug } from "@/components/structure/page-parts";
import { PagedStories } from "@/components/structure/section-archive";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = { params: Promise<{ slug: string }> };

async function findAuthor(slug: string) {
  const articles = await getAllPublishedArticles();
  const byAuthor = articles.filter((article) => article.author && authorSlug(article.author) === slug);
  return { name: byAuthor[0]?.author, articles: byAuthor };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await findAuthor((await params).slug);
  return name ? { title: `${name} | Shrimp.News` } : {};
}

/**
 * Contributor page from the reference (`#author`): crumbs, profile header,
 * then "Published work" — every published article by this author.
 */
export default async function AuthorPage({ params }: Props) {
  const { name, articles } = await findAuthor((await params).slug);
  if (!name) notFound();

  const sorted = [...articles].sort((a, b) => articleDate(b).localeCompare(articleDate(a)));

  return (
    <>
      <p className="crumbs">
        <Link href="/">Shrimp.News</Link> / Contributors / {name}
      </p>
      <section className="profile page-title profile-text-only">
        <div>
          <p className="eyebrow">Shrimp.News</p>
          <h2>{name}</h2>
        </div>
      </section>
      {sorted.length ? (
        <section className="rule-section author-archive" id="archive-list">
          <SectionHead
            text="Published work"
            detail={`${sorted.length} ${sorted.length === 1 ? "article" : "articles"}`}
          />
          <PagedStories articles={sorted} currentAuthor={authorSlug(name) === "shrimp-news-editorial" ? name : undefined} />
        </section>
      ) : null}
    </>
  );
}
