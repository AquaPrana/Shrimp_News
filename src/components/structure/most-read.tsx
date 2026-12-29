import { RuledHeading, StoryList, storyRows } from "@/components/structure/page-parts";
import type { PublicArticle } from "@/lib/article-types";
import {
  selectFeaturedHomepageArticles,
  selectPopularHomepageArticles,
  selectRecentHomepageArticles,
} from "@/lib/featured-homepage-articles";

/** The four "Most read" stories, chosen as on the homepage: popular, then featured, then newest. */
export function selectMostRead(articles: PublicArticle[], count = 4): PublicArticle[] {
  return [
    ...selectPopularHomepageArticles(articles, 5),
    ...selectFeaturedHomepageArticles(articles),
    ...selectRecentHomepageArticles(articles, 12),
  ]
    .filter((article, index, list) => list.findIndex((item) => item.id === article.id) === index)
    .slice(0, count);
}

/** "Most read" panel (prototype `ranked-stories`): numbered rows with a thumbnail and Read more. */
export function MostReadPanel({ stories, title = "Most read" }: { stories: PublicArticle[]; title?: string }) {
  if (!stories.length) return null;
  return (
    <section className="rule-section ranked-stories">
      <RuledHeading title={title} />
      <div lang="en">
        <StoryList items={storyRows(stories)} ranked thumbnails />
      </div>
    </section>
  );
}
