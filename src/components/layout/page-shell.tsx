"use client";

import type { ReactNode } from "react";
import { Crumbs, PageTitle } from "@/components/structure/page-parts";
import { useLanguage, type CopyKey } from "@/context/language-context";

/** Light content panel for navigation/category pages (not home blue cards). */
export const PAGE_CONTENT_PANEL_CLASS =
  "rounded-2xl border border-slate-200 bg-[#F7FBFF] p-5 text-sm leading-7 text-slate-700 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:rounded-[28px] sm:p-8 sm:text-base sm:leading-8";

type PageShellProps = {
  titleKey: CopyKey;
  descriptionKey: CopyKey;
  eyebrowKey?: CopyKey;
  /** Single body blob (paragraphs separated by blank lines). Prefer bodyKeys for new pages. */
  bodyKey?: CopyKey;
  /** Ordered copy keys — one paragraph/block per section. */
  bodyKeys?: readonly CopyKey[];
  hideTitleAndDescription?: boolean;
  /** Optional overrides for search results and similar dynamic headings. */
  customTitle?: string;
  customDescription?: string;
  children?: ReactNode;
};

export function PageShell({
  titleKey,
  descriptionKey,
  eyebrowKey,
  bodyKey,
  bodyKeys,
  hideTitleAndDescription = false,
  customTitle,
  customDescription,
  children,
}: PageShellProps) {
  const { t } = useLanguage();

  const resolvedParagraphs =
    bodyKeys?.map((key) => t(key).trim()).filter(Boolean) ??
    (bodyKey
      ? t(bodyKey)
          .split(/\n{2,}/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
      : []);

  const showHeading =
    !hideTitleAndDescription || Boolean(customTitle || customDescription);
  const showIntro = Boolean(eyebrowKey) || showHeading;

  const title = customTitle || t(titleKey);

  // Page structure from the Shrimp.News prototype (crumbs + page title); copy unchanged.
  return (
    <>
      {showIntro ? <Crumbs items={[{ label: title }]} /> : null}
      {showIntro ? (
        <PageTitle
          label={eyebrowKey ? t(eyebrowKey) : undefined}
          title={showHeading ? title : ""}
          description={showHeading ? customDescription || t(descriptionKey) : undefined}
        />
      ) : null}
      {children ??
        (resolvedParagraphs.length > 0 ? (
          <section className="rule-section article-copy">
            {resolvedParagraphs.map((paragraph, index) => (
              <p key={index} style={{ whiteSpace: "pre-line" }}>
                {paragraph}
              </p>
            ))}
          </section>
        ) : null)}
    </>
  );
}
