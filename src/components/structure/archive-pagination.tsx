"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { archivePageHref, parseArchivePage } from "@/lib/archive-page";

function scrollToArchive() {
  document.getElementById("archive-list")?.scrollIntoView({ block: "start" });
}

/**
 * Current archive page and links to the others.
 * With `inUrl` the page number lives in the address (`?page=2`), so pages can be opened
 * directly, refreshed, bookmarked and crawled. All stories are already loaded, so the
 * address is changed with the History API and no new request is made; Next.js keeps
 * `useSearchParams` in step, including for Back and Forward.
 */
export function useArchivePage(inUrl: boolean) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [localPage, setLocalPage] = useState(1);

  const linkTo = (page: number) => {
    const href = inUrl ? archivePageHref(pathname, searchParams.toString(), page) : "#archive-list";
    return {
      href,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        // Let the browser handle "open in new tab" and similar clicks.
        if (inUrl && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
        event.preventDefault();
        if (inUrl) window.history.pushState(null, "", href);
        else setLocalPage(page);
        scrollToArchive();
      },
    };
  };

  return { page: inUrl ? parseArchivePage(searchParams.get("page")) : localPage, linkTo };
}
