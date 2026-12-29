import type { ReactNode } from "react";

/** Line icons used by the prototype's share bar and footer (interfaceIcon in the reference). */
const PATHS: Record<string, ReactNode> = {
  WhatsApp: (
    <>
      <path d="M21 11.7a9 9 0 0 1-13.4 7.8L3 21l1.4-4.5A9 9 0 1 1 21 11.7Z" />
      <path d="M8 7.5c-1 1-1 2.6 1.4 5.2 2.7 2.6 4.9 2.7 5.9 1.6l.6-.8-3-1.4-.9 1c-1.4-.5-2.5-1.7-3-3l.8-.8-1.2-2.4Z" fill="currentColor" stroke="none" />
    </>
  ),
  Facebook: <path fill="currentColor" d="M14 8h3V4h-3a5 5 0 0 0-5 5v2H6v4h3v7h4v-7h3l1-4h-4V9a1 1 0 0 1 1-1Z" />,
  X: <path fill="currentColor" stroke="none" d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3.1l7.2-8.3L2 2h6.5l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L7.5 4H5.7l12.1 15.9Z" />,
  LinkedIn: <path fill="currentColor" stroke="none" d="M3 8h4v13H3zM5 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm5 6h4v1.6c.7-1.2 1.8-1.9 3.4-1.9 2.9 0 4.6 1.9 4.6 5.4V21h-4v-7.2c0-1.5-.5-2.4-1.8-2.4-1.4 0-2.2 1-2.2 2.6v7h-4Z" />,
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  YouTube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" />
    </>
  ),
  PDF: (
    <>
      <path d="M14 2H5v20h14V7zM14 2v6h5" />
      <path d="M7 15h10M7 18h7" />
    </>
  ),
  More: <path d="M12 5v14M5 12h14" />,
};

export function InterfaceIcon({ name }: { name: keyof typeof PATHS | string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}

/** Shrimp.News social profiles shown in the footer. */
export const FOOTER_SOCIAL: [string, string][] = [
  ["Facebook", "https://www.facebook.com/profile.php?id=61580776233747"],
  ["Instagram", "https://www.instagram.com/shrimpnewsenglish?igsh=MWg5ZmpvdzZ3bmo4cg=="],
  ["X", "https://x.com/Shrimp_News"],
  ["LinkedIn", "https://www.linkedin.com/company/shrimpnews/"],
  ["YouTube", "https://www.youtube.com/@ShrimpNewsEnglish"],
];
