import Link from "next/link";
import { Crumbs } from "@/components/structure/page-parts";

/** Editorial Policy (prototype `#info?page=editorial`). */
export default function EditorialPolicyPage() {
  return (
    <>
      <Crumbs items={[{ label: "Editorial Policy" }]} />
      <article className="approved-policy article-copy" lang="en">
        <header className="page-title">
          <h2>Editorial Policy</h2>
          <p>Shrimp.News</p>
        </header>
        <p className="policy-intro">{"Shrimp.News is committed to providing accurate, reliable and relevant news and information about shrimp farming and the shrimp industry. Our editorial standards focus on factual reporting, practical relevance, transparency and responsible communication."}</p>
        <h3>{"Editorial Independence"}</h3>
        <p>{"Editorial decisions are guided by news value, industry relevance and readers' interests. Commercial relationships, advertising and promotional activities do not influence independent editorial coverage."}</p>
        <h3>{"Accuracy and Verification"}</h3>
        <p>{"We make reasonable efforts to verify information before publication. Industry claims, farming data, disease-related information, market updates and official announcements are checked against credible sources wherever possible. Unverified claims are not presented as established facts."}</p>
        <h3>{"Sources and Attribution"}</h3>
        <p>{"We use information from credible sources, including government departments, research institutions, scientific publications, industry organisations, farmers, processors, exporters and other relevant stakeholders. Sources are appropriately acknowledged."}</p>
        <h3>{"Editorial Selection"}</h3>
        <p>{"We prioritise developments that matter to shrimp farmers and industry stakeholders, including shrimp farming, disease management, water quality, feed and nutrition, technology, farm economics, market prices, exports, government policies and industry developments. We prioritise meaningful stories over publishing simply to maintain frequency."}</p>
        <h3>{"Farming and Technical Information"}</h3>
        <p>{"Farming recommendations and technical information are presented responsibly and, wherever possible, supported by scientific research, expert inputs or credible institutional sources. Farming outcomes vary by location, culture practices, species and pond conditions. Technical information is not a universal recommendation for every farm."}</p>
        <h3>{"Disease-Related Information"}</h3>
        <p>{"Disease-related articles are prepared with particular care. We rely on credible scientific and institutional sources and expert inputs wherever available. We avoid unverified disease claims, unnecessary alarm and misleading statements about prevention or treatment."}</p>
        <h3>{"Farm-Gate Prices and Market Updates"}</h3>
        <p>{"Shrimp prices vary by location, count size, buyer, quality and market conditions. Price updates should include the date, location, count size, price per kilogram and source or reference wherever available. Outdated or unverified prices are not presented as current market rates."}</p>
        <h3>{"Images and Visual Content"}</h3>
        <p>{"We aim to use authentic photographs from farms, processing facilities, laboratories, industry events and other relevant locations. Images must accurately represent the subject. AI-generated or illustrative visuals, when used, must be clearly distinguishable from authentic photographs."}</p>
        <h3>{"Corrections and Updates"}</h3>
        <p>{"We review reported errors and make appropriate corrections or updates. Significant changes to published information are handled transparently."}</p>
        <h3>{"Sponsored and Promotional Content"}</h3>
        <p>{"Paid promotions, advertisements and sponsored articles are clearly identified. Commercial partnerships do not determine independent editorial coverage or influence editorial conclusions."}</p>
        <h3>{"Use of Artificial Intelligence"}</h3>
        <p>{"AI tools may assist with research, drafting, translation and editing. All content is subject to human review and verification before publication. AI tools do not replace scientific validation, expert judgement or editorial responsibility."}</p>
        <h3>{"Reader Feedback"}</h3>
        <p>{"We welcome feedback, corrections and relevant information from shrimp farmers, researchers, industry professionals and other readers. All submissions are subject to editorial review."}</p>
        <h3>{"Our Commitment"}</h3>
        <p>{"Shrimp.News aims to provide dependable industry information and practical, responsible journalism that helps shrimp farmers and industry stakeholders stay informed about developments in the shrimp sector."}</p>
        <Link className="outline-action" href="/contact">
          Contact Us
        </Link>
      </article>
    </>
  );
}
