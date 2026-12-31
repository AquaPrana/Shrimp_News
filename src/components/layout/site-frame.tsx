"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { LanguageContentTranslator } from "@/components/layout/language-content-translator";
import { PageShare } from "@/components/layout/page-share";
import { TelAquaFlowAds, TelAquaPopup, TelAquaSideAds } from "@/components/layout/telaqua-ads";
import { useLanguage } from "@/context/language-context";
import { originalImage } from "@/lib/image-props";

/** Prototype screens with their own Telugu copy (no translation note in Telugu). */
const TELUGU_SCREENS = ["/andhra-pradesh", "/disease-guide", "/water-quality"];

const TRANSLATION_NOTE = {
  hi: "अनुवाद उपलब्ध न होने पर प्रकाशित सामग्री अंग्रेज़ी में दिखाई जाती है।",
  te: "తెలుగు అనువాదం లేని కథనాలు ఆంగ్లంలో చూపబడతాయి.",
} as const;

/**
 * Outer frame from the Shrimp.News prototype: `.site[data-publication="shrimp"]`
 * with `.is-compact` toggled at 820px, exactly as the prototype does.
 */
export function SiteFrame({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const { language } = useLanguage();
  const isHome = pathname === "/";
  const showNote =
    !isAdmin &&
    language !== "en" &&
    (language !== "te" || !TELUGU_SCREENS.some((screen) => pathname === screen || pathname.startsWith(`${screen}/`)));

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    // The reference prototype switches to its compact layout at 820px.
    const update = () => frame.classList.toggle("is-compact", frame.clientWidth <= 820);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);

    // Images that fail to load inside the page content are hidden, as in the prototype.
    const hideBrokenImage = (event: Event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || !image.closest("main")) return;
      // If only the resized copy fails, show the uploaded photo itself.
      const original = originalImage(image.src);
      if (original) {
        image.removeAttribute("srcset");
        image.src = original;
      } else {
        image.hidden = true;
      }
    };
    // Clicking elsewhere closes the language menu, the share menu and header search results.
    const closeMenus = (event: MouseEvent) => {
      const target = event.target as Node;
      const languageMenu = frame.querySelector<HTMLDetailsElement>(".publication-languages[open]");
      if (languageMenu && !languageMenu.contains(target)) languageMenu.open = false;
      const moreSharing = frame.querySelector<HTMLDetailsElement>(".share-more[open]");
      if (moreSharing && !moreSharing.contains(target)) moreSharing.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const languageMenu = (event.target as Element).closest?.<HTMLDetailsElement>(".publication-languages[open]");
      if (languageMenu) {
        languageMenu.open = false;
        languageMenu.querySelector("summary")?.focus();
      }
    };
    frame.addEventListener("error", hideBrokenImage, true);
    frame.addEventListener("click", closeMenus);
    frame.addEventListener("keydown", closeOnEscape);
    return () => {
      observer.disconnect();
      frame.removeEventListener("error", hideBrokenImage, true);
      frame.removeEventListener("click", closeMenus);
      frame.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={ref} className="site flex min-h-full flex-1 flex-col" data-publication="shrimp" aria-label="Publication">
      {!isAdmin ? <LanguageContentTranslator /> : null}
      {header}
      {!isAdmin ? (
        <Suspense fallback={null}>
          <PageShare />
        </Suspense>
      ) : null}
      <main
        id="publication-content"
        tabIndex={-1}
        className={isAdmin ? "min-w-0 flex-1" : `site-content${isHome ? "" : " shrimp-inner"} min-w-0 flex-1`}
      >
        {showNote ? <p className="translation-note" data-no-translate>{TRANSLATION_NOTE[language as "hi" | "te"]}</p> : null}
        {children}
        {!isAdmin ? <TelAquaSideAds isHome={isHome} /> : null}
      </main>
      {!isAdmin ? <TelAquaFlowAds /> : null}
      {!isAdmin ? <TelAquaPopup /> : null}
      {footer}
    </div>
  );
}
