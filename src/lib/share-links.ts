/** Title and full address of the page being shared. */
export type SharePage = { title: string; url: string };

/**
 * Sharing links for the current page (WEB-03). They open each network's share or compose
 * screen, where the visitor picks the recipient or audience. Company profiles live in the
 * footer and the company WhatsApp number on Contact Us, not here.
 */
export function buildShareLinks({ title, url }: SharePage) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return {
    WhatsApp: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
    // Facebook and LinkedIn accept only the address; they read the title from the page itself.
    Facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    X: `https://x.com/intent/post?text=${t}&url=${u}`,
    LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    Email: `mailto:?subject=${t}&body=${u}`,
  };
}

/**
 * Compose windows of the common web mail services, opened with the title as the subject and the
 * address in the message. The visitor adds the recipient and sends it from their own account.
 */
export function buildMailLinks({ title, url }: SharePage) {
  const subject = encodeURIComponent(title);
  const body = encodeURIComponent(`${title}\n\n${url}`);
  return {
    Gmail: `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`,
    Outlook: `https://outlook.live.com/mail/0/deeplink/compose?subject=${subject}&body=${body}`,
    "Outlook (work)": `https://outlook.office.com/mail/deeplink/compose?subject=${subject}&body=${body}`,
    "Yahoo Mail": `https://compose.mail.yahoo.com/?subject=${subject}&body=${body}`,
  };
}

/**
 * Address to share. Article links are clean (no tracking or other query parameters);
 * other pages keep their query, e.g. the archive page number.
 */
export function shareUrl(origin: string, pathname: string, search: string) {
  return new URL(pathname + (pathname.startsWith("/articles/") ? "" : search), origin).href;
}
