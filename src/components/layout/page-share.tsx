"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useUi } from "@/hooks/use-ui";
import { downloadArticlePdf } from "@/lib/article-pdf";
import { buildMailLinks, buildShareLinks, shareUrl } from "@/lib/share-links";

const PUBLIC_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || "https://shrimp.news";

/** Filled white brand icons for the coloured share buttons. */
const SHARE_ICONS: Record<string, ReactNode> = {
  WhatsApp: (
    <>
      <path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Z" />
      <path d="M16.4 14c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.4-.3Z" />
    </>
  ),
  Facebook: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path
        fill="#0866ff"
        d="M13.4 22v-7.1h2.4l.4-2.8h-2.8v-1.8c0-.8.2-1.4 1.4-1.4h1.5V6.4a20 20 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2H8v2.8h2.4V22Z"
      />
    </>
  ),
  X: (
    <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78Zm-1.08 16.18h1.7L7.4 4.73H5.58Z" />
  ),
  LinkedIn: (
    <path d="M3.5 8.5h3.8V21H3.5ZM5.4 2.6a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Zm4.3 5.9h3.6v1.7h.1a4 4 0 0 1 3.6-2c3.8 0 4.5 2.5 4.5 5.8V21h-3.8v-6.2c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9.7Z" />
  ),
  PDF: (
    <>
      <path d="M6 2h8.6L20 7.4V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 1.6a.4.4 0 0 0-.4.4v16c0 .2.2.4.4.4h12c.2 0 .4-.2.4-.4V8.1h-4.6V3.6Z" />
      <path d="M8 17.9c.7.5 1.9-.6 3.2-3 .9-.4 2-.7 3-.9 1.4 1.1 2.6 1.4 2.8.7.3-.8-1.2-1.1-2.7-1-.7-.6-1.4-1.6-2-2.6.4-1.5.5-2.8 0-3-.6-.2-.9.9-.6 2.6.2.7.4 1.3.6 1.9-.3.9-.8 2-1.3 2.9-1.6.7-3.6 1.7-3 2.4Zm1-.6c.3-.6 1-1.1 1.7-1.5-.6.9-1.2 1.6-1.7 1.5Zm2.9-6.4c-.2-.9 0-1.5.1-1.5.2 0 .2.8-.1 1.5Zm.2 2.5c.4.6.8 1.1 1.2 1.5l-1.9.6.7-2.1Zm3.4 1.9c.6 0 1.1.2 1 .4 0 .2-.6 0-1-.4Z" />
    </>
  ),
  More: <path d="M10.6 4h2.8v6.6H20v2.8h-6.6V20h-2.8v-6.6H4v-2.8h6.6Z" />,
};

function ShareIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      {SHARE_ICONS[name]}
    </svg>
  );
}

const SHARE_CHANNELS = ["WhatsApp", "Facebook", "X", "LinkedIn"] as const;

/** Headline of the open article; other pages share the publication name. */
function currentTitle(pathname: string) {
  const heading = document.querySelector(".site-content .article-heading h2, .site-content article h1, .site-content .article-heading h1");
  return (pathname.startsWith("/articles/") && heading?.textContent?.replace(/\s+/g, " ").trim()) || "Shrimp.News";
}

/** Fixed share rail from the reference prototype (`aside.page-share`). */
export function PageShare() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sharedUrl, setSharedUrl] = useState(`${PUBLIC_ORIGIN}${pathname}`);
  const [title, setTitle] = useState("Shrimp.News");
  const [feedback, setFeedback] = useState("");
  const [fallback, setFallback] = useState(false);
  const [savingPdf, setSavingPdf] = useState(false);
  const fieldRef = useRef<HTMLInputElement>(null);
  const ui = useUi();

  useEffect(() => {
    const address = new URL(window.location.href);
    const local = ["localhost", "127.0.0.1"].includes(address.hostname);
    const origin = local ? PUBLIC_ORIGIN : address.origin;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSharedUrl(shareUrl(origin, address.pathname, address.search));
    setFeedback("");
    setFallback(false);
    // Read the headline now, so title and address always belong to the same article, and once
    // more shortly after in case the page content arrived late.
    setTitle(currentTitle(pathname));
    const timer = window.setTimeout(() => setTitle(currentTitle(pathname)), 400);
    return () => window.clearTimeout(timer);
  }, [pathname, searchParams]);

  const links = buildShareLinks({ title, url: sharedUrl });
  const mailLinks = Object.entries(buildMailLinks({ title, url: sharedUrl }));

  const pdfLabel = pathname.startsWith("/articles/") ? "Download PDF" : "Print or save as PDF";

  /** Articles are saved as a PDF file; other pages, or a failed download, open the print window. */
  async function savePdf() {
    if (savingPdf) return;
    if (!pathname.startsWith("/articles/")) {
      window.print();
      return;
    }
    setSavingPdf(true);
    try {
      if (!(await downloadArticlePdf(title, sharedUrl))) window.print();
    } catch {
      window.print();
    } finally {
      setSavingPdf(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(sharedUrl);
      setFallback(false);
      setFeedback(ui("Link copied"));
    } catch {
      setFallback(true);
      setFeedback(ui("Select and copy the link"));
      window.setTimeout(() => {
        fieldRef.current?.focus();
        fieldRef.current?.select();
      });
    }
  }

  return (
    <aside className="page-share" aria-label={ui("Share this page")}>
      <span className="page-share-label">
        <svg className="page-share-label-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
          <path d="M18 16.1c-.8 0-1.5.3-2 .8l-7.1-4.2a3 3 0 0 0 0-1.4l7-4.1A3 3 0 1 0 15 5c0 .2 0 .5.1.7L8 9.8a3 3 0 1 0 0 4.4l7.1 4.2-.1.6a3 3 0 1 0 3-2.9Z" />
        </svg>
        <span>{ui("Shares")}</span>
      </span>
      {SHARE_CHANNELS.map((name) => (
        <a
          key={name}
          className={`share-channel share-${name.toLowerCase()}`}
          href={links[name]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${name}`}
          title={`Share on ${name}`}
        >
          <ShareIcon name={name} />
        </a>
      ))}
      <button
        className="share-channel share-pdf"
        type="button"
        aria-label={ui(pdfLabel)}
        title={ui(pdfLabel)}
        aria-busy={savingPdf}
        onClick={savePdf}
      >
        <ShareIcon name="PDF" />
      </button>
      <details className="share-more">
        <summary className="share-channel" aria-label={ui("More sharing options")} title={ui("More sharing options")}>
          <ShareIcon name="More" />
        </summary>
        <div className="share-menu">
          <span className="share-menu-title">{ui("Share by email")}</span>
          {mailLinks.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}</a>
          ))}
          <a href={links.Email}>{ui("Other email app")}</a>
          <button type="button" onClick={copyLink}>{ui("Copy link")}</button>
          <input
            ref={fieldRef}
            className="share-copy-fallback"
            aria-label={ui("Share link")}
            readOnly
            hidden={!fallback}
            value={fallback ? sharedUrl : ""}
          />
          <span className="share-feedback" role="status">{feedback}</span>
        </div>
      </details>
    </aside>
  );
}
