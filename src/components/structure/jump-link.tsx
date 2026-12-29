"use client";

import type { ReactNode } from "react";

/**
 * Link to a section on the same page (e.g. "#article-body"). Browsers ignore a
 * second click on the same #hash, so this scrolls to the section every time.
 */
export function JumpLink({ href, className, children }: { href: `#${string}`; className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        const target = document.getElementById(href.slice(1));
        if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        if (window.location.hash !== href) window.history.pushState(window.history.state, "", href);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {children}
    </a>
  );
}
