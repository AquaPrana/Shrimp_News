import {
  Crumbs,
  OutlineAction,
  PageTitle,
  SectionHead,
  StoryList,
  articleDate,
  storyRows,
} from "@/components/structure/page-parts";
import {
  DISEASE_TOPICS,
  WATER_QUALITY_TOPICS,
  type GuideLanguage,
  type GuideTopic,
} from "@/data/shrimp-structure";
import { uiLabel } from "@/data/ui-labels";
import { LatestNews } from "@/components/homepage/home-page";
import { DeskStory } from "@/components/structure/desk-story";
import { DiseaseGuideSearch } from "@/components/structure/disease-guide-search";
import type { PublicArticle } from "@/lib/article-types";

const withLang = (path: string, language: GuideLanguage) => (language === "te" ? `${path}?lang=te` : path);

/** "Browse all Shrimp.News articles" (`shrimpArchiveLink` in the reference). */
function ArchiveLink({ language }: { language: GuideLanguage }) {
  return <OutlineAction href="/articles#archive-list">{uiLabel(language, "Browse all Shrimp.News articles")}</OutlineAction>;
}

/** Disease Guide index (prototype `guidePage`). */
export function DiseaseGuideIndex({
  language,
  coverage = [],
}: {
  language: GuideLanguage;
  /** Published health articles shown under "Published coverage". */
  coverage?: PublicArticle[];
}) {
  const te = language === "te";
  const ui = (label: string) => uiLabel(language, label);
  return (
    <>
      <Crumbs items={[{ label: ui("Health & Disease") }]} />
      <PageTitle
        district
        lang={language}
        label={te ? "విభాగం ఆర్కైవ్" : "Section archive"}
        title={ui("Disease Guide")}
        description={te ? "వ్యాధి పేరుతో సమాచారాన్ని వెతకండి." : "Browse reference entries by disease name."}
      />
      <DiseaseGuideSearch
        language={language}
        labels={{ browse: te ? "వ్యాధుల జాబితా" : "Browse the guide", coverage: ui("Published coverage") }}
        topics={DISEASE_TOPICS.map((topic) => ({
          slug: topic.slug,
          label: te ? topic.te : topic.name,
          href: withLang(`/disease-guide/${topic.slug}`, language),
          keywords: [topic.name, topic.te, ...topic.keywords],
        }))}
        coverage={storyRows(coverage)}
      />
      <div className="guide-archive-link">
        <ArchiveLink language={language} />
      </div>
    </>
  );
}

/** One Disease Guide entry (prototype `diseasePage`): published coverage for the disease. */
export function DiseaseEntry({
  topic,
  language,
  related,
}: {
  topic: GuideTopic;
  language: GuideLanguage;
  related: PublicArticle[];
}) {
  const te = language === "te";
  const ui = (label: string) => uiLabel(language, label);
  const guide = withLang("/disease-guide", language);
  return (
    <>
      <Crumbs items={[{ label: ui("Disease Guide"), href: guide }]} />
      <PageTitle
        district
        lang={language}
        label={te ? "విభాగం ఆర్కైవ్" : "Section archive"}
        title={te ? topic.te : topic.name}
      />
      <section className="rule-section">
        <SectionHead text={ui("Published coverage")} />
        {te && related.length ? <p>{ui("English articles")}</p> : null}
        {related.length ? (
          <div lang="en">
            <StoryList archive items={storyRows(related)} />
          </div>
        ) : (
          <p>
            {te
              ? "ఈ అంశంపై ప్రచురిత కథనాలు ఇంకా లేవు."
              : "No dedicated story on this topic was found in the current Shrimp.News collection."}
          </p>
        )}
        <ArchiveLink language={language} />
      </section>
      <OutlineAction href={guide}>{te ? "వ్యాధుల జాబితాకు తిరిగి వెళ్ళండి" : "Browse all guide entries"}</OutlineAction>
    </>
  );
}

/** Water Quality stories with pH in the headline; the rest belong to Dissolved oxygen (as in the prototype). */
const isPhStory = (article: PublicArticle) => /\bph\b/i.test(article.title);

/**
 * Water Quality (prototype `waterPage`): title, the topic boxes in place of the
 * prototype's topic dropdown, then the "desk": the chosen topic's stories (lead +
 * list) with "Latest: <other topic>" beside them. /water-quality shows Pond water
 * pH like the prototype's default; /water-quality/<topic> shows that topic.
 */
export function WaterQualityPage({
  entry,
  language,
  coverage = [],
}: {
  entry?: GuideTopic;
  language: GuideLanguage;
  /** All published water-quality articles, newest first. */
  coverage?: PublicArticle[];
}) {
  const te = language === "te";
  const ui = (label: string) => uiLabel(language, label);
  const current = entry ?? WATER_QUALITY_TOPICS[0];
  const other = WATER_QUALITY_TOPICS.find((topic) => topic.slug !== current.slug) ?? WATER_QUALITY_TOPICS[1];
  const sorted = [...coverage].sort((a, b) => articleDate(b).localeCompare(articleDate(a)));
  const ph = sorted.filter(isPhStory);
  const oxygen = sorted.filter((article) => !isPhStory(article));
  const mainStories = current.slug === "water-ph" ? ph : oxygen;
  const sideStories = (current.slug === "water-ph" ? oxygen : ph).slice(0, 4);
  const [lead, ...rest] = mainStories;
  const name = (topic: GuideTopic) => (te ? topic.te : topic.name);
  return (
    <>
      <Crumbs
        items={
          entry
            ? [{ label: ui("Water Quality"), href: withLang("/water-quality", language) }, { label: name(entry) }]
            : [{ label: ui("Water Quality") }]
        }
      />
      <PageTitle lang={language} title={ui("Water Quality")} />
      <div className={sideStories.length ? "shrimp-desk shrimp-desk-flow" : "shrimp-desk shrimp-desk-flow shrimp-desk-single"} id="archive-list">
        <SectionHead text={name(current)} />
        {sideStories.length ? (
          <aside className="shrimp-desk-side" aria-label={`Latest: ${name(other)}`}>
            <LatestNews
              stories={sideStories}
              title={`Latest: ${name(other)}`}
              viewAllHref={withLang(`/water-quality/${other.slug}`, language)}
              label={name(other)}
              readMore={false}
            />
          </aside>
        ) : null}
        <section className="shrimp-desk-main" aria-label={name(current)}>
          {lead ? (
            <>
              <DeskStory article={lead} lead />
              {rest.length ? (
                <div className="section-head shrimp-desk-related-head">
                  <h3>{te ? "సంబంధిత కథనాలు" : "Related Articles"}</h3>
                </div>
              ) : null}
              {rest.length ? (
                <div className="shrimp-desk-list">
                  {rest.map((article) => (
                    <DeskStory key={article.id} article={article} />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p>{te ? "ఈ అంశంపై ప్రచురిత కథనాలు ఇంకా లేవు." : "No dedicated story was found in the current collection."}</p>
          )}
        </section>
      </div>
    </>
  );
}
