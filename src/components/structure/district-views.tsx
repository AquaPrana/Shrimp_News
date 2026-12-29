import {
  Crumbs,
  DistrictGrid,
  OutlineAction,
  PageTitle,
  SectionHead,
  StoryList,
  districtHref,
  storyRows,
} from "@/components/structure/page-parts";
import { DistrictJumpRow } from "@/components/structure/district-jump-row";
import Link from "next/link";
import {
  ANDHRA_KEYWORDS,
  DISTRICTS,
  articleMatchesKeywords,
  sectionForCategory,
  type District,
  type GuideLanguage,
} from "@/data/shrimp-structure";
import { getDistrictPrices } from "@/data/district-prices";
import type { PublicArticle } from "@/lib/article-types";

/** Andhra Pradesh hub (prototype `districtIndex`). */
export function DistrictIndex({ articles }: { articles: PublicArticle[] }) {
  const local = articles.filter((article) => articleMatchesKeywords(article, ANDHRA_KEYWORDS)).slice(0, 8);
  // Prototype "Browse district coverage": districts that have stories, two newest each.
  const coverage = DISTRICTS.map((district) => ({
    district,
    stories: articles.filter((article) => articleMatchesKeywords(article, district.keywords)).slice(0, 2),
  })).filter((entry) => entry.stories.length > 0);
  // Districts without published stories show "Coverage pending", as in the prototype.
  const covered = new Set(coverage.map(({ district }) => district.slug));
  return (
    <>
      <Crumbs items={[{ label: "Andhra Pradesh" }]} />
      <PageTitle
        district
        title="Andhra Pradesh"
        description="Statewide updates and district reporting for shrimp farmers."
      />
      <section className="district-block">
        <SectionHead text="Find your district" />
        <DistrictGrid covered={covered} />
      </section>
      {coverage.length ? (
        <section className="rule-section coverage-module">
          <div className="ruled-heading">
            <h3>Browse district coverage</h3>
          </div>
          <div className="coverage-grid">
            {coverage.map(({ district, stories }) => (
              <section className="coverage-card" key={district.slug}>
                <div className="ruled-heading">
                  <h3>{district.name}</h3>
                  <Link className="section-action" href={districtHref(district)}>
                    View archive
                  </Link>
                </div>
                <div lang="en">
                  <StoryList archive items={storyRows(stories)} />
                </div>
              </section>
            ))}
          </div>
        </section>
      ) : null}
      <section className="rule-section">
        <SectionHead text="Latest from Andhra Pradesh" />
        <div lang="en">
          <StoryList archive items={storyRows(local)} />
        </div>
      </section>
    </>
  );
}

/** District archive (prototype `districtPage`). Articles are matched by district name until tags exist. */
export function DistrictPageView({
  district,
  language,
  articles,
}: {
  district: District;
  language: GuideLanguage;
  articles: PublicArticle[];
}) {
  const te = language === "te";
  const name = te ? district.te : district.name;
  const local = articles.filter((article) => articleMatchesKeywords(article, district.keywords));
  const districtPrices = getDistrictPrices(district.slug);
  const farmerStories = local.filter(
    (article) => sectionForCategory(article.category) === "Farming" || /\bfarm(?:s|ers?|ing)?\b/i.test(article.title),
  );

  return (
    <>
      <Crumbs
        items={[{ label: te ? "ఆంధ్రప్రదేశ్" : "Andhra Pradesh", href: "/andhra-pradesh" }, { label: name }]}
      />
      <PageTitle
        district
        lang={language}
        label={te ? "జిల్లా వార్తలు" : "District archive"}
        title={name}
        description={te ? "జిల్లా వార్తలు, ధరలు, రైతుల కథనాలు." : "News, market prices and farming stories from this district."}
      />
      <DistrictJumpRow language={language} />
      {te && local.length ? <p>క్రింద ఉన్న కథనాలు ఆంగ్లంలో ఉన్నాయి.</p> : null}
      <section className="rule-section" id="local-news">
        <SectionHead text={te ? "స్థానిక వార్తలు" : "Local news"} />
        {local.length ? (
          <div lang="en">
            <StoryList archive items={storyRows(local)} />
          </div>
        ) : (
          <p>{te ? "ఈ జిల్లాకు ప్రచురిత కథనాలు ఇంకా లేవు." : "No published Shrimp.News stories are available for this district yet."}</p>
        )}
      </section>
      <section className="rule-section" id="local-prices">
        <SectionHead text={te ? "ఫార్మ్-గేట్ ధరలు" : "Farm-gate prices"} detail={name} />
        {districtPrices.length ? (
          <table className="price-table">
            <thead>
              <tr>
                <th scope="col">{te ? "కౌంట్" : "Count"}</th>
                <th scope="col">{te ? "ధర" : "Price"}</th>
                <th scope="col">{te ? "నవీకరణ" : "Updated"}</th>
              </tr>
            </thead>
            <tbody>
              {districtPrices.map((row) => (
                <tr key={row.count}>
                  <td>{row.count}</td>
                  <td>{row.price}</td>
                  <td>{row.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <>
            <p>
              {te
                ? `${name} జిల్లా ఫార్మ్-గేట్ ధరలు ఇంకా ప్రచురించబడలేదు.`
                : `Farm-gate prices for ${name} have not been published yet.`}
            </p>
            <OutlineAction href="/prices">
              {te ? "ప్రచురించిన ధరల నివేదికను చూడండి" : "View the published farmgate price report"}
            </OutlineAction>
          </>
        )}
      </section>
      <section className="rule-section" id="local-stories">
        <SectionHead text={te ? "రైతుల కథనాలు" : "Farmer stories"} />
        {farmerStories.length ? (
          <div lang="en">
            <StoryList archive items={storyRows(farmerStories)} />
          </div>
        ) : (
          <p>{te ? "ఈ జిల్లాకు రైతుల కథనాలు ఇంకా లేవు." : "No published farmer stories for this district yet."}</p>
        )}
      </section>
      <OutlineAction href="/andhra-pradesh">{te ? "ఆంధ్రప్రదేశ్" : "Andhra Pradesh"}</OutlineAction>
    </>
  );
}
