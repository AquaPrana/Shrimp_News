import "server-only";
import { articleStatus, publicArticleWhere } from "@/lib/article-publication";

import type { Article as PrismaArticle, Prisma } from "@prisma/client";
import type {
  ArticleCategory,
  ArticleMainCategory,
  PublicArticle,
} from "@/lib/article-types";
import { resolveArticleTaxonomy } from "@/lib/article-types";
import { normalizeArticlePagination } from "@/lib/article-pagination";
import { logDatabaseError, prisma } from "@/lib/prisma";
import {
  TOPIC_CATEGORIES as SHARED_TOPIC_CATEGORIES,
  TOPIC_LABELS,
  baseSlug,
  isArticleTopic,
  normalizeArticleTopic,
} from "@/lib/public-articles-shared";

export const TOPIC_CATEGORIES = SHARED_TOPIC_CATEGORIES;
export {
  TOPIC_LABELS,
  isArticleTopic,
  baseSlug,
  normalizeArticleTopic,
};

/** Prefer real aquaculture covers over the shared placeholder. */
const ARTICLE_IMAGE_OVERRIDES: Record<string, string> = {
  "andhra-pradesh-seeks-centres-support-to-protect-aquaculture-sector-amid-rising-shrimp-feed-costs":
    "/images/articles/andrapradesh-aqua-culture.jpeg",
  "from-budget-to-pond": "/images/articles/budget-to-pond.jpeg",
};

const FIXED_FEATURE_ARTICLES: readonly PublicArticle[] = [
  {
    id: "fixed-from-budget-to-pond",
    title:
      "From Budget to Pond — Can India Track Its 2026 Aquaculture Promises to the Farmer?",
    slug: "from-budget-to-pond",
    excerpt:
      "India’s major 2026 aquaculture commitments are tested against a five-stage public-delivery standard, from Budget announcement to measurable benefit at the pond.",
    content: "",
    featuredImageUrl: "/images/articles/budget-to-pond.jpeg",
    featuredImageAlt: "From Budget to Pond – Aquaculture Analysis",
    mainCategory: "india",
    category: "Research & Innovations",
    author: "Shrimp News Editorial",
    status: "published",
    isFeatured: false,
    isPopular: false,
    seoTitle:
      "From Budget to Pond — Can India Track Its 2026 Aquaculture Promises to the Farmer?",
    seoDescription:
      "India’s major 2026 aquaculture commitments are tested against a five-stage public-delivery standard, from Budget announcement to measurable benefit at the pond.",
    sourceUrl: "/articles/from-budget-to-pond",
    topics: ["national", "research"],
    createdAt: "2026-07-23T00:00:00.000Z",
    updatedAt: "2026-07-23T00:00:00.000Z",
    publishedAt: "2026-07-23T00:00:00.000Z",
  },
];

const FIXED_FEATURE_ARTICLE_SLUGS = new Set(
  FIXED_FEATURE_ARTICLES.map((article) => baseSlug(article.slug)),
);

const SUBCATEGORY_TOPICS = Object.entries(TOPIC_CATEGORIES).reduce<
  Record<string, string[]>
>((result, [topic, values]) => {
  if (
    topic === "india" ||
    topic === "global" ||
    topic === "national" ||
    topic === "international"
  )
    return result;
  for (const value of values) (result[value] ??= []).push(topic);
  return result;
}, {});

function resolvePublicImageUrl(slug: string, imageUrl: string | null) {
  if (imageUrl?.trim() && !imageUrl.includes("ArticleImage.jpeg")) {
    return imageUrl.trim();
  }
  return ARTICLE_IMAGE_OVERRIDES[slug] ?? imageUrl;
}

function isTrueFlag(value: unknown) {
  return value === true || value === 1 || value === "1" || value === "true";
}

export function mapPublicArticle(article: PrismaArticle): PublicArticle {
  const createdAt = article.createdAt.toISOString();
  const featuredImageUrl = resolvePublicImageUrl(article.slug, article.imageUrl);
  const taxonomy = resolveArticleTaxonomy({
    mainCategory: article.mainCategory,
    category: article.category,
  });
  const regionTopic =
    taxonomy.mainCategory === "global" ? "international" : "national";
  const topicTopics = SUBCATEGORY_TOPICS[taxonomy.category] || [];

  return {
    id: article.id,
    title: article.title,
    slug: baseSlug(article.slug),
    excerpt: article.excerpt || "",
    content: article.content,
    featuredImageUrl,
    featuredImageAlt: article.title,
    mainCategory: taxonomy.mainCategory,
    category: taxonomy.category,
    author: "Shrimp News Editorial",
    status: "published",
    isFeatured: isTrueFlag(article.isFeatured),
    isPopular: isTrueFlag(article.isPopular),
    seoTitle: article.title,
    seoDescription: article.excerpt || "",
    sourceUrl: null,
    topics: [regionTopic, ...topicTopics],
    createdAt,
    updatedAt: article.updatedAt.toISOString(),
    publishedAt: article.publishedAt?.toISOString() || article.scheduledAt?.toISOString() || createdAt,
  };
}

type ListOptions = {
  topic?: string | null;
  category?: string | null;
  mainCategory?: string | null;
  q?: string | null;
  limit?: number;
  page?: number;
  isFeatured?: boolean;
  isPopular?: boolean;
};

function normalizeRegion(value: string | null | undefined) {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "national" || normalized === "india") return "india";
  if (normalized === "international" || normalized === "global") return "global";
  return null;
}

function regionFilter(region: "india" | "global"): Prisma.StringFilter {
  return region === "india"
    ? { in: ["India", "india", "National", "national"] }
    : { in: ["Global", "global", "International", "international"] };
}

/**
 * Compact alphanumeric key for case/space/punctuation-insensitive matching.
 * "&" and "and" both become "and" before non-alphanumerics are stripped.
 */
function normalizeSearchValue(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

/** Alias compact keys → canonical subcategory compact keys. */
const CATEGORY_ALIASES: Record<string, string> = {
  marketindustry: "marketsindustry",
  marketsandindustry: "marketsindustry",
  marketandindustry: "marketsindustry",
  technologyandequipment: "technologyequipment",
  researchandinnovation: "researchinnovations",
  researchandinnovations: "researchinnovations",
  researchinnovation: "researchinnovations",
  aquatichealth: "shrimphealth",
};

function applyCategoryAlias(normalized: string): string {
  return CATEGORY_ALIASES[normalized] || normalized;
}

function sortPublishedArticlesDesc(a: PublicArticle, b: PublicArticle) {
  const aTime = Date.parse(a.publishedAt || a.createdAt);
  const bTime = Date.parse(b.publishedAt || b.createdAt);
  return bTime - aTime;
}

function fixedArticleMatchesOptions(
  article: PublicArticle,
  options: ListOptions,
  rawQuery: string,
) {
  const topicRegion = normalizeRegion(options.topic);
  const requestedRegion = normalizeRegion(options.mainCategory);

  if (topicRegion && article.mainCategory !== topicRegion) return false;

  if (options.topic && TOPIC_CATEGORIES[options.topic]) {
    if (!TOPIC_CATEGORIES[options.topic].includes(article.category)) return false;
  } else if (requestedRegion && article.mainCategory !== requestedRegion) {
    return false;
  } else if (options.category && article.category !== options.category) {
    return false;
  }

  if (rawQuery && publicSearchScore(article, rawQuery) === 0) return false;
  if (typeof options.isFeatured === "boolean" && article.isFeatured !== options.isFeatured) return false;
  if (typeof options.isPopular === "boolean" && article.isPopular !== options.isPopular) return false;

  return true;
}

function mergeFixedFeatureArticles(
  articles: PublicArticle[],
  options: ListOptions,
  rawQuery: string,
  hiddenFixedSlugs: Set<string>,
) {
  const fixed = FIXED_FEATURE_ARTICLES.filter((article) =>
    !hiddenFixedSlugs.has(article.slug) && fixedArticleMatchesOptions(article, options, rawQuery),
  );

  return [...articles.filter((article) => !FIXED_FEATURE_ARTICLE_SLUGS.has(baseSlug(article.slug))), ...fixed].sort(
    (a, b) =>
      (rawQuery ? publicSearchScore(b, rawQuery) - publicSearchScore(a, rawQuery) : 0) ||
      sortPublishedArticlesDesc(a, b),
  );
}

function buildBasePublishedWhere(
  options: ListOptions,
): Prisma.ArticleWhereInput {
  const topicRegion = normalizeRegion(options.topic);
  const requestedRegion = normalizeRegion(options.mainCategory);
  const where: Prisma.ArticleWhereInput = {
    AND: [publicArticleWhere()],
  };

  if (typeof options.isFeatured === "boolean") {
    where.isFeatured = options.isFeatured;
  }
  if (typeof options.isPopular === "boolean") {
    where.isPopular = options.isPopular;
  }

  if (topicRegion) {
    where.mainCategory = regionFilter(topicRegion);
  } else if (options.topic && TOPIC_CATEGORIES[options.topic]) {
    where.category = { in: TOPIC_CATEGORIES[options.topic] };
  } else if (requestedRegion) {
    where.mainCategory = regionFilter(requestedRegion);
  } else if (options.category) {
    where.category = options.category;
  }

  return where;
}

/** Plain, lower-case text of an article body (HTML tags and entities removed). */
function searchableBody(value: string | null | undefined) {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .toLowerCase();
}

/**
 * Search score for public search: 2 = title or category match, 1 = every
 * keyword appears in the summary or article text, 0 = no match.
 * Matching is done in TypeScript after a published-article fetch.
 */
function publicSearchScore(
  article: {
    title: string;
    category: string;
    mainCategory?: string | null;
    excerpt?: string | null;
    content?: string | null;
  },
  rawQuery: string,
): number {
  if (articleMatchesPublicSearch(article, rawQuery)) return 2;
  const words = rawQuery
    .toLowerCase()
    .replace(/&/g, "and")
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((word) => word.length > 1);
  if (!words.length) return 0;
  const body = `${searchableBody(article.excerpt)} ${searchableBody(article.content)}`;
  return words.every((word) => body.includes(word)) ? 1 : 0;
}

/**
 * Title / category / subcategory match (the strongest search signal).
 */
function articleMatchesPublicSearch(
  article: {
    title: string;
    category: string;
    mainCategory?: string | null;
  },
  rawQuery: string,
): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return true;

  const queryWords = trimmed
    .toLowerCase()
    .replace(/&/g, "and")
    .split(/\s+/)
    .filter(Boolean);

  const normalizedQuery = applyCategoryAlias(normalizeSearchValue(trimmed));
  if (!normalizedQuery) return true;

  const titleSource = article.title ?? "";
  const normalizedTitle = normalizeSearchValue(titleSource);
  // Schema: `category` = topic subcategory; `mainCategory` = india | global.
  const normalizedCategory = applyCategoryAlias(
    normalizeSearchValue(article.mainCategory ?? ""),
  );
  const normalizedSubcategory = applyCategoryAlias(
    normalizeSearchValue(article.category ?? ""),
  );

  const titleWordsMatch = queryWords.every((word) =>
    normalizedTitle.includes(normalizeSearchValue(word)),
  );

  const titleCompactMatch = normalizedTitle.includes(normalizedQuery);

  const categoryMatch =
    normalizedCategory.includes(normalizedQuery) ||
    normalizedSubcategory.includes(normalizedQuery) ||
    normalizedQuery === normalizedSubcategory ||
    normalizedQuery === normalizedCategory;

  return titleWordsMatch || titleCompactMatch || categoryMatch;
}

/**
 * Fetch published canonical English articles (with all language columns).
 * Language option is ignored for filtering — clients select fields locally.
 */
export async function queryPublishedArticles(
  options: ListOptions = {},
): Promise<PublicArticle[]> {
  const { limit, skip } = normalizeArticlePagination(options);
  const where = buildBasePublishedWhere(options);
  const rawQuery = options.q?.trim() ?? "";
  // A database draft/schedule must also hide a matching built-in feature.
  const fixedRows = await prisma.article.findMany({
    where: { slug: { in: [...FIXED_FEATURE_ARTICLE_SLUGS] } },
    select: { slug: true, isPublished: true, scheduledAt: true },
  });
  const hiddenFixedSlugs = new Set(fixedRows.filter((row) => articleStatus(row) !== "published").map((row) => row.slug));

  // Fetch bounded windows for immediate and scheduled publications independently.
  if (!rawQuery) {
    const groups = await Promise.all([
      prisma.article.findMany({
        where: { AND: [where, { scheduledAt: null }] },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: skip + limit,
      }),
      prisma.article.findMany({
        where: { AND: [where, { scheduledAt: { not: null } }] },
        orderBy: { scheduledAt: "desc" },
        take: skip + limit,
      }),
    ]);
    const rows = groups.flat();
    return mergeFixedFeatureArticles(
      rows.map(mapPublicArticle),
      options,
      rawQuery,
      hiddenFixedSlugs,
    ).slice(skip, skip + limit);
  }

  // Search: fetch published candidates first, filter in TS, then paginate.
  // Avoid Prisma `contains` / collation issues; match in TypeScript instead.
  const SEARCH_FETCH_LIMIT = 500;
  const rows = await prisma.article.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: SEARCH_FETCH_LIMIT,
  });

  // Title/category matches first, then articles whose summary or text
  // contains every keyword; newest first within each group.
  const matched = rows
    .map(mapPublicArticle)
    .map((article) => ({ article, score: publicSearchScore(article, rawQuery) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || sortPublishedArticlesDesc(a.article, b.article),
    )
    .map((entry) => entry.article);

  return mergeFixedFeatureArticles(
    matched,
    options,
    rawQuery,
    hiddenFixedSlugs,
  ).slice(skip, skip + limit);
}

/** The published articles matching a search, best match first and newest first within each group. */
export function searchArticles(articles: PublicArticle[], query: string): PublicArticle[] {
  const rawQuery = query.trim();
  if (!rawQuery) return articles;
  return articles
    .map((article) => ({ article, score: publicSearchScore(article, rawQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || sortPublishedArticlesDesc(a.article, b.article))
    .map((entry) => entry.article);
}

function fixedFeatureArticleBySlug(slug: string) {
  const base = baseSlug(slug);
  return (
    FIXED_FEATURE_ARTICLES.find((article) => baseSlug(article.slug) === base) ?? null
  );
}

export async function getPublishedArticles(
  options: ListOptions = {},
): Promise<PublicArticle[]> {
  try {
    return await queryPublishedArticles(options);
  } catch (error) {
    logDatabaseError("public-articles.list", error);
    return [];
  }
}

/** One published article, or null when there is none. Throws when the database cannot be read. */
export async function queryPublishedArticleBySlug(slug: string): Promise<PublicArticle | null> {
  const fixed = fixedFeatureArticleBySlug(slug);
  if (fixed) {
    const stored = await prisma.article.findUnique({
      where: { slug: fixed.slug },
      select: { isPublished: true, scheduledAt: true },
    });
    return stored && articleStatus(stored) !== "published" ? null : fixed;
  }
  const source = await prisma.article.findFirst({
    where: { AND: [publicArticleWhere()], slug },
  });
  return source ? mapPublicArticle(source) : null;
}

export async function getPublishedArticleBySlug(
  slug: string,
): Promise<PublicArticle | null> {
  try {
    return await queryPublishedArticleBySlug(slug);
  } catch (error) {
    logDatabaseError("public-articles.get", error);
    return null;
  }
}

export async function getRelatedPublishedArticles(
  article: PublicArticle,
  limit = 3,
): Promise<PublicArticle[]> {
  try {
    const related = await queryPublishedArticles({
      category: article.category,
      limit: limit + 1,
    });
    return related
      .filter((candidate) => baseSlug(candidate.slug) !== baseSlug(article.slug))
      .slice(0, limit);
  } catch (error) {
    logDatabaseError("public-articles.related", error);
    return [];
  }
}

export type { ArticleMainCategory, ArticleCategory };
