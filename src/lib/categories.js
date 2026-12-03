// Every section of the site, with the RSS feeds that fill it.
// `newsdata` is the matching NewsData.io filter, used only when NEWSDATA_API_KEY is set.

const BBC = (path) => ({ name: "BBC News", url: `https://feeds.bbci.co.uk/${path}/rss.xml` });
const PROTHOM_ALO = { name: "Prothom Alo", url: "https://en.prothomalo.com/feed/" };
const TBS = { name: "The Business Standard", url: "https://www.tbsnews.net/top-news/rss.xml" };
const AL_JAZEERA = { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" };

export const CATEGORIES = [
  {
    slug: "bangladesh",
    name: "Bangladesh",
    description: "Politics, economy and everyday life across Bangladesh.",
    sources: [PROTHOM_ALO, TBS],
    newsdata: "country=bd",
  },
  {
    slug: "world",
    name: "World",
    description: "Global affairs, conflicts and diplomacy.",
    sources: [BBC("news/world"), AL_JAZEERA],
    newsdata: "category=world",
  },
  {
    slug: "business",
    name: "Business",
    description: "Markets, companies and the economy.",
    sources: [BBC("news/business")],
    newsdata: "category=business",
  },
  {
    slug: "technology",
    name: "Technology",
    description: "AI, gadgets, startups and the internet.",
    sources: [BBC("news/technology")],
    newsdata: "category=technology",
  },
  {
    slug: "sports",
    name: "Sports",
    description: "Cricket, football and everything in between.",
    sources: [BBC("sport")],
    newsdata: "category=sports",
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    description: "Film, music, arts and culture.",
    sources: [BBC("news/entertainment_and_arts")],
    newsdata: "category=entertainment",
  },
  {
    slug: "science",
    name: "Science",
    description: "Discoveries, space and the environment.",
    sources: [BBC("news/science_and_environment")],
    newsdata: "category=science",
  },
  {
    slug: "health",
    name: "Health",
    description: "Medicine, wellbeing and public health.",
    sources: [BBC("news/health")],
    newsdata: "category=health",
  },
];

// The front page mixes the main international and Bangladeshi feeds.
export const TOP_STORIES = {
  slug: "top",
  name: "Top Stories",
  description: "The most important stories right now.",
  sources: [BBC("news"), PROTHOM_ALO, TBS],
  newsdata: "category=top",
};

// The Bangla edition (/bangla): Bangla-language feeds, shown with Bangla type and labels.
export const BANGLA_EDITION = {
  slug: "bangla",
  name: "বাংলা",
  description: "বাংলাদেশ ও বিশ্বের সর্বশেষ খবর",
  lang: "bn",
  sources: [
    { name: "প্রথম আলো", url: "https://www.prothomalo.com/feed/" },
    { name: "বিবিসি বাংলা", url: "https://feeds.bbci.co.uk/bengali/rss.xml" },
  ],
  newsdata: "country=bd&language=bn",
};

export function getCategory(slug) {
  if (slug === TOP_STORIES.slug) return TOP_STORIES;
  if (slug === BANGLA_EDITION.slug) return BANGLA_EDITION;
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}
