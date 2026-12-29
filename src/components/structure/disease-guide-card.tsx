import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { useUi } from "@/hooks/use-ui";
import { DISEASE_TOPICS } from "@/data/shrimp-structure";

/** Homepage Disease Guide promo, as in the Shrimp.News prototype. */
export function DiseaseGuideCard() {
  const { language } = useLanguage();
  const ui = useUi();
  const telugu = language === "te";
  return (
    <section className="guide-promo" aria-labelledby="guide-promo-title">
      <h3 id="guide-promo-title">{ui("Disease Guide")}</h3>
      <ul
        className="guide-preview-links"
        aria-label="Disease topics"
        tabIndex={0}
      >
        {DISEASE_TOPICS.map((topic) => (
          <li key={topic.slug}>
            <Link href={`/disease-guide/${topic.slug}`}>{telugu ? topic.te : topic.name}</Link>
          </li>
        ))}
      </ul>
      <Link className="outline-action" href="/disease-guide">
        {ui("Open the guide")}
      </Link>
    </section>
  );
}
