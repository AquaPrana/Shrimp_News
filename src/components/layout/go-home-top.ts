import type { MouseEvent } from "react";

/**
 * Click handler for the Shrimp.News logos (header and footer).
 * From any other page the logo link navigates home, and Next.js opens the page
 * at its top. On the home page itself the link would do nothing, so this
 * scrolls back to the top and clears any #hash from the address.
 */
export function goHomeTop(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return; // let "open in new tab" etc. work normally
  }
  if (window.location.pathname !== "/") return;
  event.preventDefault();
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
}

/**
 * Click handler for links to a section of the home page (e.g. Newsletter →
 * "/#newsletter"). The browser ignores a second click on the same #hash, so on
 * the home page this scrolls to the section on every click. From other pages
 * the link navigates home and Next.js scrolls to the section.
 */
export function goToHomeSection(sectionId: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (window.location.pathname !== "/") return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== `#${sectionId}`) {
      window.history.pushState(window.history.state, "", `${window.location.pathname}${window.location.search}#${sectionId}`);
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}

/**
 * Same as goToHomeSection, for a section of another page (e.g. footer "About Us"
 * → "/about#about-us"): on that page every click scrolls to the section.
 */
export function goToPageSection(pathname: string, sectionId: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (window.location.pathname !== pathname) return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", `${pathname}${window.location.search}#${sectionId}`);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}
