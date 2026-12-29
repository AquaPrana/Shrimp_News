import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Shrimp.News information page (`shrimpInformationPage` in the reference):
 * crumbs, then a reading column with the page title and its content.
 */
export function InformationPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <p className="crumbs">
        <Link href="/">Shrimp.News</Link> / {title}
      </p>
      <article className="inner-reading">
        <header className="page-title">
          <h2>{title}</h2>
        </header>
        {children}
      </article>
    </>
  );
}

/** External "outline" link (`sourceLink` in the reference). */
export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="outline-action" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
