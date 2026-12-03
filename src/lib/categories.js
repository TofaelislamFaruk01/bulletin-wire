// Every section of the site, with the RSS feeds that fill it. Section names and
// descriptions are in the dictionaries (src/lib/i18n), so they exist in both languages.
// `newsdata` is the matching NewsData.io filter, used only when NEWSDATA_API_KEY is set.

const BBC = (path) => ({ name: "BBC News", url: `https://feeds.bbci.co.uk/${path}/rss.xml` });
const PROTHOM_ALO = { name: "Prothom Alo", url: "https://en.prothomalo.com/feed/" };
const TBS = { name: "The Business Standard", url: "https://www.tbsnews.net/top-news/rss.xml" };
const AL_JAZEERA = { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" };

export const CATEGORIES = [
  {
    slug: "bangladesh",
    sources: [PROTHOM_ALO, TBS],
    newsdata: "country=bd",
  },
  {
    slug: "world",
    sources: [BBC("news/world"), AL_JAZEERA],
    newsdata: "category=world",
  },
  {
    slug: "business",
    sources: [BBC("news/business")],
    newsdata: "category=business",
  },
  {
    slug: "technology",
    sources: [BBC("news/technology")],
    newsdata: "category=technology",
  },
  {
    slug: "sports",
    sources: [BBC("sport")],
    newsdata: "category=sports",
  },
  {
    slug: "entertainment",
    sources: [BBC("news/entertainment_and_arts")],
    newsdata: "category=entertainment",
  },
  {
    slug: "science",
    sources: [BBC("news/science_and_environment")],
    newsdata: "category=science",
  },
  {
    slug: "health",
    sources: [BBC("news/health")],
    newsdata: "category=health",
  },
];

// The English front page mixes the main international and Bangladeshi feeds.
export const TOP_STORIES = {
  slug: "top",
  sources: [BBC("news"), PROTHOM_ALO, TBS],
  newsdata: "category=top",
};

export const getCategory = (slug) =>
  slug === TOP_STORIES.slug ? TOP_STORIES : (CATEGORIES.find((c) => c.slug === slug) ?? null);

export const isSection = (slug) => CATEGORIES.some((c) => c.slug === slug);

/**
 * The Bangla site reads Bangla publishers directly (no machine translation).
 * They publish one feed each, so stories are sorted into sections by their URL:
 * prothomalo.com/sports/cricket/… is a sports story.
 */
export const BANGLA_SOURCES = [
  { name: "প্রথম আলো", url: "https://www.prothomalo.com/feed/" },
  { name: "বিবিসি বাংলা", url: "https://feeds.bbci.co.uk/bengali/rss.xml" },
  { name: "জাগো নিউজ", url: "https://www.jagonews24.com/rss/rss.xml" },
  { name: "ঢাকা পোস্ট", url: "https://www.dhakapost.com/rss/rss.xml" },
];
export const BANGLA_NEWSDATA = "country=bd&language=bn";

// First part of the story's URL path → our section. Anything else (opinion, video, jobs…)
// still appears on the Bangla front page, just not in a section.
const BANGLA_SECTION_PATHS = {
  bangladesh: "bangladesh",
  national: "bangladesh",
  country: "bangladesh",
  politics: "bangladesh",
  "law-courts": "bangladesh",
  campus: "bangladesh",
  capital: "bangladesh",
  world: "world",
  international: "world",
  business: "business",
  economy: "business",
  technology: "technology",
  tech: "technology",
  "info-tech": "technology",
  sports: "sports",
  entertainment: "entertainment",
  science: "science",
  health: "health",
};
// More specific paths win: prothomalo.com/technology/science/… is science.
const BANGLA_SUBSECTION_PATHS = {
  "technology/science": "science",
  "lifestyle/health": "health",
  "lifestyle/health-tips": "health",
};

export function banglaSectionFromUrl(link) {
  try {
    const [first, second] = new URL(link).pathname.split("/").filter(Boolean);
    return BANGLA_SUBSECTION_PATHS[`${first}/${second}`] ?? BANGLA_SECTION_PATHS[first] ?? null;
  } catch {
    return null;
  }
}
