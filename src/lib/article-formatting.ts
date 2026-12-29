type DisplayLanguage = "en" | "hi" | "te";

const teluguCategories: Record<string, string> = {
  Farming: "సాగు",
  Markets: "మార్కెట్లు",
  "Water Quality": "నీటి నాణ్యత",
  "Health & Disease": "ఆరోగ్యం & వ్యాధులు",
  "Feed & Nutrition": "మేత & పోషణ",
  Technology: "సాంకేతికత",
  "Latest News": "తాజా వార్తలు",
};

export function getCategoryLabel(category: string, language: DisplayLanguage = "en") {
  if (language === "te") return teluguCategories[category] || category;
  return category;
}

export function formatReadTime(minutes: number, language: DisplayLanguage = "en") {
  const value = Math.max(1, Math.ceil(minutes));
  return language === "te" ? `${value} నిమిషాల పఠనం` : `${value} min read`;
}

export function getArticleLabel(language: DisplayLanguage = "en") {
  return language === "te" ? "కథనం" : "ARTICLE";
}

export function getReadArticleLabel(language: DisplayLanguage = "en") {
  return language === "te" ? "కథనం చదవండి" : "Read Article";
}

export function getAuthorLabel(language: DisplayLanguage = "en") {
  return language === "te" ? "ష్రింప్ న్యూస్ సంపాదకీయం" : "Shrimp News Editorial";
}

export function formatLocalizedDate(
  value: string | Date,
  language: DisplayLanguage = "en",
  options?: Intl.DateTimeFormatOptions,
) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}
