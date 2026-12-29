/**
 * Site structure from the FN-SN Wireframe Assessment (9 Dec 2026).
 *
 * Telugu strings here are example interface copy for layout review only.
 * Per the assessment, all Telugu text must pass editorial review
 * (Ajay drafts, editorial reviews, Madhavi reads aloud, Prasanna publishes)
 * before production publication.
 */

import { LANGUAGE_SWITCHER_ENABLED } from "@/data/site-settings";

export type GuideLanguage = "en" | "te";

export const FISHERY_NEWS_URL = "https://fishery.news";

export type SectionLink = { label: string; href: string };

/** Primary section links shown below the masthead (PDF p. 7). */
export const SECTION_NAV: SectionLink[] = [
  { label: "Latest News", href: "/articles" },
  { label: "Andhra Pradesh", href: "/andhra-pradesh" },
  { label: "Farming", href: "/farming" },
  { label: "Health & Disease", href: "/disease-guide" },
  { label: "Water Quality", href: "/water-quality" },
  { label: "Feed & Nutrition", href: "/feed-nutrition" },
  { label: "Markets", href: "/markets-industry" },
  { label: "Technology", href: "/technology" },
];

/** Trending links in the navy top bar. */
export const TRENDING_LINKS: SectionLink[] = [
  { label: "Farm-gate prices", href: "/prices" },
  { label: "District news", href: "/andhra-pradesh" },
];

export type District = {
  slug: string;
  name: string;
  te: string;
  blurb: string;
  teBlurb: string;
  /** Words used to match articles until district tags exist in the CMS. */
  keywords: string[];
};

export const DISTRICTS: District[] = [
  {
    slug: "nellore",
    name: "Nellore",
    te: "నెల్లూరు",
    blurb: "Southern farming belt",
    teBlurb: "దక్షిణ సాగు ప్రాంతం",
    keywords: ["nellore", "kavali", "gudur"],
  },
  {
    slug: "prakasam",
    name: "Prakasam",
    te: "ప్రకాశం",
    blurb: "Coastal farming",
    teBlurb: "తీర ప్రాంత సాగు",
    keywords: ["prakasam", "ongole", "chirala"],
  },
  {
    slug: "krishna",
    name: "Krishna",
    te: "కృష్ణా",
    blurb: "Kolleru region",
    teBlurb: "కొల్లేరు ప్రాంతం",
    keywords: ["krishna district", "kolleru", "machilipatnam", "kaikaluru", "gudivada", "avanigadda"],
  },
  {
    slug: "west-godavari",
    name: "West Godavari",
    te: "పశ్చిమ గోదావరి",
    blurb: "Core farming belt",
    teBlurb: "ప్రధాన సాగు ప్రాంతం",
    keywords: ["west godavari", "godavari", "bhimavaram", "eluru", "palakollu", "narsapur", "narasapur", "akividu", "tadepalligudem"],
  },
  {
    slug: "east-godavari",
    name: "East Godavari",
    te: "తూర్పు గోదావరి",
    blurb: "Hatchery corridor",
    teBlurb: "హ్యాచరీ కారిడార్",
    keywords: ["east godavari", "godavari", "rajahmundry", "rajamahendravaram", "amalapuram", "konaseema"],
  },
  {
    slug: "kakinada",
    name: "Kakinada",
    te: "కాకినాడ",
    blurb: "Processing hub",
    teBlurb: "ప్రాసెసింగ్ కేంద్రం",
    keywords: ["kakinada", "uppada", "tallarevu", "konaseema"],
  },
  {
    slug: "srikakulam",
    name: "Srikakulam",
    te: "శ్రీకాకుళం",
    blurb: "Northern cluster",
    teBlurb: "ఉత్తర క్లస్టర్",
    keywords: ["srikakulam"],
  },
];

export const ANDHRA_KEYWORDS = [
  "andhra",
  ...DISTRICTS.flatMap((district) => district.keywords),
];

export function getDistrict(slug: string) {
  return DISTRICTS.find((district) => district.slug === slug);
}

export type GuideTopic = {
  slug: string;
  name: string;
  te: string;
  summary: string;
  teSummary: string;
  /** Section headings each topic page should cover once editorial copy is approved. */
  outline: string[];
  teOutline: string[];
  keywords: string[];
};

const DISEASE_OUTLINE = [
  "What it looks like",
  "When in the crop it comes",
  "What raises the risk",
  "What to do and who to call",
];

const DISEASE_OUTLINE_TE = [
  "ఇది ఎలా కనిపిస్తుంది",
  "పంటలో ఎప్పుడు వస్తుంది",
  "ప్రమాదాన్ని ఏది పెంచుతుంది",
  "ఏమి చేయాలి, ఎవరిని సంప్రదించాలి",
];

/** Six Disease Guide topics, in the order shown on the homepage card (PDF p. 5). */
export const DISEASE_TOPICS: GuideTopic[] = [
  {
    slug: "white-spot",
    name: "White spot",
    te: "తెల్ల మచ్చల వ్యాధి",
    summary: "White spot syndrome virus (WSSV) and how it shows up in the pond.",
    teSummary: "వైట్ స్పాట్ సిండ్రోమ్ వైరస్ మరియు చెరువులో దాని లక్షణాలు.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["white spot", "wssv"],
  },
  {
    slug: "ehp",
    name: "EHP",
    te: "ఈహెచ్‌పీ",
    summary: "Enterocytozoon hepatopenaei and slow growth in the crop.",
    teSummary: "ఎంటెరోసైటోజూన్ హెపటోపెనై మరియు పంటలో నెమ్మదిగా పెరుగుదల.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["ehp", "enterocytozoon"],
  },
  {
    slug: "running-mortality-syndrome",
    name: "Running mortality syndrome",
    te: "రన్నింగ్ మార్టాలిటీ సిండ్రోమ్",
    summary: "Steady daily losses through the crop and what farmers check first.",
    teSummary: "పంట కాలంలో రోజువారీ నష్టాలు మరియు రైతులు ముందుగా చూడవలసినవి.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["running mortality", "rms"],
  },
  {
    slug: "white-gut",
    name: "White gut",
    te: "తెల్ల పేగు సమస్య",
    summary: "White gut and white faeces: signs, timing and pond conditions.",
    teSummary: "తెల్ల పేగు మరియు తెల్ల మలం: లక్షణాలు, సమయం, చెరువు పరిస్థితులు.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["white gut", "white feces", "white faeces"],
  },
  {
    slug: "vibrio",
    name: "Vibrio",
    te: "విబ్రియో",
    summary: "Vibrio bacteria, pond load and related shrimp health problems.",
    teSummary: "విబ్రియో బ్యాక్టీరియా, చెరువు భారం మరియు సంబంధిత ఆరోగ్య సమస్యలు.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["vibrio"],
  },
  {
    slug: "black-gill",
    name: "Black gill",
    te: "నల్ల మొప్పలు",
    summary: "Black gill: causes linked to pond bottom and water quality.",
    teSummary: "నల్ల మొప్పలు: చెరువు అడుగు మరియు నీటి నాణ్యతకు సంబంధించిన కారణాలు.",
    outline: DISEASE_OUTLINE,
    teOutline: DISEASE_OUTLINE_TE,
    keywords: ["black gill"],
  },
];

/** Water Quality index topics (PDF p. 9). */
export const WATER_QUALITY_TOPICS: GuideTopic[] = [
  {
    slug: "water-ph",
    name: "Pond water pH",
    te: "చెరువు నీటి పీహెచ్",
    summary: "Reading pH through the day and what large swings mean for the crop.",
    teSummary: "రోజంతా పీహెచ్‌ను చదవడం మరియు పెద్ద మార్పులు పంటకు ఏమి సూచిస్తాయి.",
    outline: ["Why it matters", "How and when to test", "Safe range to review", "What to do if it drifts"],
    teOutline: ["ఇది ఎందుకు ముఖ్యం", "ఎలా, ఎప్పుడు పరీక్షించాలి", "సమీక్షించవలసిన సురక్షిత పరిధి", "మారితే ఏమి చేయాలి"],
    keywords: ["ph"],
  },
  {
    slug: "dissolved-oxygen",
    name: "Dissolved oxygen",
    te: "నీటిలో కరిగిన ఆక్సిజన్",
    summary: "Night-time oxygen dips, aeration and early warning signs.",
    teSummary: "రాత్రి సమయంలో ఆక్సిజన్ తగ్గుదల, ఏరేషన్ మరియు ముందస్తు హెచ్చరికలు.",
    outline: ["Why it matters", "How and when to test", "Safe range to review", "What to do if it drops"],
    teOutline: ["ఇది ఎందుకు ముఖ్యం", "ఎలా, ఎప్పుడు పరీక్షించాలి", "సమీక్షించవలసిన సురక్షిత పరిధి", "తగ్గితే ఏమి చేయాలి"],
    keywords: ["dissolved oxygen", "aeration", "aerator"],
  },
];

/** Keywords for Water Quality "Published coverage" (matched on article titles). */
export const WATER_QUALITY_KEYWORDS = [
  "water quality",
  "water hardness",
  "pond water",
  "ammonia",
  "nitrite",
  "plankton",
  "salinity",
  "alkalinity",
  "hardness",
  "dissolved oxygen",
  "aeration",
  "ph",
];

export const FEED_KEYWORDS = ["feed", "nutrition", "fcr", "feeding"];

export function parseGuideLanguage(value: string | string[] | undefined): GuideLanguage {
  if (!LANGUAGE_SWITCHER_ENABLED) return "en"; // language options hidden
  return value === "te" ? "te" : "en";
}

/** Case-insensitive keyword match on title, excerpt and body. */
export function articleMatchesKeywords(
  article: { title: string; excerpt: string; content: string },
  keywords: string[],
) {
  const haystack = `${article.title} ${article.excerpt} ${article.content}`.toLowerCase();
  return keywords.some((keyword) => {
    const word = keyword.toLowerCase();
    if (word.length <= 3) {
      return new RegExp(`\\b${word}\\b`).test(haystack);
    }
    return haystack.includes(word);
  });
}

/** Shrimp.News section label for an article's CMS category (prototype section names). */
export function sectionForCategory(category: string): string {
  switch (category) {
    case "Shrimp Farming":
      return "Farming";
    case "Shrimp Health":
      return "Health & Disease";
    case "Technology & Equipment":
    case "Research & Innovations":
      return "Technology";
    case "Shrimp Prices":
    case "Markets & Industry":
    case "Domestic Consumption":
      return "Markets";
    default:
      return category;
  }
}
