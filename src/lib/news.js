import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { XMLParser } from "fast-xml-parser";
import { BANGLA_NEWSDATA, BANGLA_SOURCES, CATEGORIES, TOP_STORIES, banglaSectionFromUrl, getCategory } from "./categories";
import { hashString, idFromSlug, slugify, stripHtml, truncateWords } from "./utils";

/**
 * Article shape used everywhere in the app:
 * { id, slug, lang, title, summary, image, link, source, author, category, publishedAt }
 * `lang` is the story's language ("en" or "bn"); `category` is a section slug or "top".
 *
 * News comes from public RSS feeds, plus NewsData.io when NEWSDATA_API_KEY is set.
 * We only keep the headline, a short summary and the image, and always link to the
 * original story: the full article stays on the publisher's site.
 */

const FETCH_TIMEOUT_MS = 8000;
const MAX_PER_CATEGORY = 60;
const USER_AGENT = "BulletinWire/1.0 (news aggregator; RSS reader)";

const xml = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  isArray: (name) => ["item", "media:content", "media:thumbnail", "category", "enclosure"].includes(name),
});

const text = (value) => {
  if (value == null) return "";
  if (typeof value === "object") return String(value["#text"] ?? "");
  return String(value);
};

function toIso(value) {
  if (!value) return null;
  const date = new Date(String(value).trim());
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// BBC thumbnails are 240px wide; the same image exists at 976px.
function upscale(url) {
  return url.replace("/ace/standard/240/", "/ace/standard/976/");
}

function pickImage(item, html) {
  const media = (item["media:content"] ?? []).filter(
    (m) => m["@_url"] && (!m["@_medium"] || m["@_medium"] === "image")
  );
  if (media.length) {
    const largest = media.reduce((a, b) => (Number(b["@_width"] || 0) > Number(a["@_width"] || 0) ? b : a));
    return largest["@_url"];
  }
  const thumb = item["media:thumbnail"]?.[0]?.["@_url"];
  if (thumb) return upscale(thumb);
  const enclosure = (item.enclosure ?? []).find((e) => String(e["@_type"] ?? "").startsWith("image"));
  if (enclosure) return enclosure["@_url"];
  return html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? null;
}

function makeArticle({ title, summary, image, link, source, author, category, publishedAt, lang }) {
  const id = hashString(link);
  return {
    id,
    // Bangla titles have no Latin letters to put in the URL.
    slug: `${slugify(title) || (lang === "bn" ? "bangla" : "story")}-${id}`,
    lang,
    title,
    summary,
    image: image || null,
    link,
    source,
    author: author || null,
    category,
    publishedAt,
  };
}

// Bangla publishers have one feed each; the story's URL says which section it belongs to.
const categoryFor = (lang, category, link) => (lang === "bn" ? (banglaSectionFromUrl(link) ?? "top") : category);

function parseRss(body, source, category, lang) {
  const items = xml.parse(body)?.rss?.channel?.item ?? [];
  return items
    .map((item) => {
      const title = stripHtml(text(item.title));
      const link = text(item.link).trim();
      if (!title || !link.startsWith("http")) return null;

      const html = text(item.description) || text(item["content:encoded"]);
      const fullHtml = text(item["content:encoded"]) || html;
      const summary = truncateWords(stripHtml(html || fullHtml).split("\n").slice(0, 2).join(" "), 60);

      return makeArticle({
        title,
        summary,
        image: pickImage(item, fullHtml),
        link,
        source: source.name,
        author: text(item["dc:creator"]) || text(item["atom:author"]?.["atom:name"]),
        category: categoryFor(lang, category, link),
        lang,
        publishedAt: toIso(text(item.pubDate) || text(item["dc:date"])),
      });
    })
    .filter(Boolean);
}

async function fetchFeed(source, category, lang = "en") {
  try {
    const res = await fetch(source.url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseRss(await res.text(), source, category, lang);
  } catch (error) {
    console.warn(`[news] ${source.name} feed failed (${source.url}): ${error.message}`);
    return [];
  }
}

// NewsData.io dates look like "2026-12-03 07:36:51" and are UTC.
function newsDataDate(value) {
  return value ? toIso(value.replace(" ", "T") + "Z") : null;
}

async function fetchNewsData(query, category, lang = "en") {
  const key = process.env.NEWSDATA_API_KEY;
  if (!key) return [];
  try {
    const language = query.includes("language=") ? "" : "&language=en";
    const url = `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(key)}&removeduplicate=1${language}&${query}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.results ?? [])
      .filter((r) => r.title && r.link)
      .map((r) =>
        makeArticle({
          title: stripHtml(r.title),
          summary: truncateWords(stripHtml(r.description ?? ""), 60),
          image: r.image_url,
          link: r.link,
          source: r.source_name || r.source_id || "NewsData",
          author: Array.isArray(r.creator) ? r.creator[0] : null,
          category: categoryFor(lang, category, r.link),
          lang,
          publishedAt: newsDataDate(r.pubDate),
        })
      );
  } catch (error) {
    console.warn(`[news] NewsData.io request failed: ${error.message}`);
    return [];
  }
}

function dedupeAndSort(articles) {
  const seenIds = new Set();
  const seenTitles = new Set();
  const unique = [];
  for (const article of articles) {
    // Not slugify: it would reduce every Bangla title to "".
    const titleKey = article.title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
    if (seenIds.has(article.id) || seenTitles.has(titleKey)) continue;
    seenIds.add(article.id);
    seenTitles.add(titleKey);
    unique.push(article);
  }
  return unique.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

/** Every Bangla story, each tagged with its section. Cached for 10 minutes. */
async function getBanglaNews() {
  "use cache";
  cacheLife("news");
  cacheTag("news", "news-bn");

  const results = await Promise.all([
    ...BANGLA_SOURCES.map((source) => fetchFeed(source, "top", "bn")),
    fetchNewsData(BANGLA_NEWSDATA, "top", "bn"),
  ]);
  return dedupeAndSort(results.flat()).slice(0, 250);
}

/**
 * Latest stories for one section ("top" for the front page), in English or Bangla.
 * Cached for 10 minutes.
 */
export async function getCategoryNews(slug, lang = "en") {
  "use cache";
  cacheLife("news");
  cacheTag("news", `news-${lang}-${slug}`);

  if (lang === "bn") {
    const all = await getBanglaNews();
    return (slug === "top" ? all : all.filter((a) => a.category === slug)).slice(0, MAX_PER_CATEGORY);
  }

  const category = getCategory(slug);
  if (!category) return [];

  const results = await Promise.all([
    ...category.sources.map((source) => fetchFeed(source, slug)),
    fetchNewsData(category.newsdata, slug),
  ]);
  return dedupeAndSort(results.flat()).slice(0, MAX_PER_CATEGORY);
}

/** Every story we currently know about, in both languages. Section stories win over front-page copies. */
export async function getAllNews() {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const lists = await Promise.all([
    ...CATEGORIES.map((c) => getCategoryNews(c.slug)),
    getCategoryNews(TOP_STORIES.slug),
    getBanglaNews(),
  ]);
  return dedupeAndSort(lists.flat());
}

// Capitalised words that start sentences or are too general to be a "topic".
const NOT_TOPICS = new Set(
  (
    "a an the and or but of in on at to for from by with as is are was were be been has have had it its this that these those " +
    "he she they we you i his her their our my who what when where why how which after before over under into about against " +
    "says said say new more most first last one two three four five six seven eight nine ten man woman men women people " +
    "how what why watch live video analysis opinion review latest update could would should will can may might must not no " +
    "mr mrs ms dr sir uk us bbc week weeks year years day days today tomorrow yesterday monday tuesday wednesday thursday " +
    "friday saturday sunday january february march april may june july august september october november december govt " +
    "utd city fc vs v man mps mp pm chief court police minister president"
  ).split(" ")
);

// A "topic" is one or two consecutive capitalised words, e.g. "Dhaka" or "Donald Trump".
function englishTopics(title) {
  const words = title.replace(/[‘’“”"'?!:,;.()\[\]]/g, " ").split(/\s+/).filter(Boolean);
  const found = new Set();
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (!/^[A-Z][a-zA-Z-]{2,}$/.test(word) || NOT_TOPICS.has(word.toLowerCase())) continue;
    const nextWord = words[i + 1];
    if (nextWord && /^[A-Z][a-zA-Z-]{2,}$/.test(nextWord) && !NOT_TOPICS.has(nextWord.toLowerCase())) {
      found.add(`${word} ${nextWord}`);
      i++;
    } else {
      found.add(word);
    }
  }
  return [...found].map((topic) => ({ key: topic, label: topic }));
}

// Common Bangla words that say nothing about the topic of a headline.
const BANGLA_STOPWORDS = new Set(
  (
    "এবং ও আর বা কিন্তু তবে যে যা যদি না নয় নি নেই আছে ছিল ছিলেন হয় হয়ে হয়েছে হয়েছেন হবে হলো হল হলে হচ্ছে করে করা " +
    "করেন করেছে করেছেন করবে করবেন করতে করার করল করলেন বলেন বলে বললেন বলেছেন জানান জানাল জানিয়েছেন দিয়ে দিলেন দেন দেওয়া " +
    "নিয়ে থেকে জন্য সঙ্গে সাথে মধ্যে পর আগে পরে এই এ সেই ওই তার তাঁর তাদের তাঁদের তিনি তারা আমি আমরা আপনি আপনার কী কি " +
    "কেন কোথায় কবে কীভাবে কেমন কোনো কোন সব সবাই সবার একটি একজন এক দুই তিন চার পাঁচ নতুন বড় ছোট আরও অনেক বেশি কম " +
    "শুরু শেষ মতো উপর ওপর বিরুদ্ধে প্রতি হাতে এখন আজ কাল গতকাল আগামী বছর বছরের মাস দিন দিনের সপ্তাহ ঘণ্টা খবর বিষয়ে " +
    "বিষয় চায় চান চাই পারে পারেন যাবে যায় গেল গেছে গেলেন এল এসেছে চলছে চলবে উঠল উঠেছে টাকা কোটি লাখ হাজার শত জন জনের " +
    "ছবি ভিডিও লাইভ যেভাবে যেখানে যার যাদের কারণে কারণ ফলে নিয়েছে নেওয়া পেল পেয়েছে পাচ্ছে দেখা দেখুন সময় আবার এখনো " +
    "এর এতে এটি এটা ওর তো বিভিন্ন একই নিজের নিজ জানুন প্রথম শীর্ষ বিশেষ পর্যন্ত চেয়ে মত হিসেবে উপলক্ষে ঘিরে দাবি " +
    "সংবাদ সম্মেলন অভিযোগ মামলা নির্দেশ আহ্বান বৈঠক প্রসঙ্গে"
  )
    .normalize("NFC")
    .split(" ")
);

// Case endings, so "ঢাকায়" and "ঢাকা", or "ভারতের" and "ভারত", count as one topic.
const BANGLA_SUFFIXES = ["য়ের", "দের", "ের", "কে", "তে", "য়", "ে"].map((s) => s.normalize("NFC"));

function banglaStem(word) {
  for (const suffix of BANGLA_SUFFIXES) {
    if (word.endsWith(suffix) && [...word].length - [...suffix].length >= 3) return word.slice(0, -suffix.length);
  }
  return word;
}

const isBanglaTopic = (word) => !BANGLA_STOPWORDS.has(word) && !BANGLA_STOPWORDS.has(banglaStem(word));

// Single words and two-word names ("তারেক রহমান") from a Bangla headline.
function banglaTopics(title) {
  const words = title
    .normalize("NFC")
    .split(/[\s,;:!?।‘’“”"'()[\]|\-–—/]+/)
    .filter((w) => /[ঀ-৿]/.test(w) && !/[০-৯0-9]/.test(w) && [...w].length >= 3);
  const found = new Map();
  for (let i = 0; i < words.length; i++) {
    if (!isBanglaTopic(words[i])) continue;
    found.set(banglaStem(words[i]), words[i]);
    const nextWord = words[i + 1];
    if (nextWord && isBanglaTopic(nextWord)) found.set(`${banglaStem(words[i])} ${banglaStem(nextWord)}`, `${words[i]} ${nextWord}`);
  }
  return [...found].map(([key, label]) => ({ key, label }));
}

/**
 * What people are talking about: names, places and subjects that appear in several of
 * today's headlines in one language. Each topic is shown in its most common spelling.
 */
export async function getTrendingTopics(lang = "en", limit = 10) {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const counts = new Map(); // key → { n, labels: Map(label → n) }
  for (const article of await getAllNews()) {
    if (article.lang !== lang) continue;
    for (const { key, label } of lang === "bn" ? banglaTopics(article.title) : englishTopics(article.title)) {
      const entry = counts.get(key) ?? { n: 0, labels: new Map() };
      entry.n++;
      entry.labels.set(label, (entry.labels.get(label) ?? 0) + 1);
      counts.set(key, entry);
    }
  }

  const minimum = lang === "bn" ? 3 : 2;
  const ranked = [...counts.entries()]
    .filter(([, e]) => e.n >= minimum)
    // A two-word name ranks a little above the single words inside it.
    .map(([key, e]) => ({ key, n: e.n, score: e.n * (key.includes(" ") ? 1.5 : 1), labels: e.labels }))
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));

  const picked = [];
  for (const topic of ranked) {
    // Skip a word already covered by a picked name ("রহমান" after "তারেক রহমান"), and vice versa.
    const parts = topic.key.split(" ");
    if (picked.some((p) => p.key.split(" ").some((w) => parts.includes(w)))) continue;
    picked.push(topic);
    if (picked.length === limit) break;
  }
  return picked.map((t) => [...t.labels.entries()].sort((a, b) => b[1] - a[1])[0][0]);
}

export async function getArticle(slug) {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const id = idFromSlug(slug);
  const all = await getAllNews();
  return all.find((a) => a.id === id) ?? null;
}

export async function getRelatedNews(article, limit = 4) {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const pool = await getCategoryNews(article.category, article.lang);
  return pool.filter((a) => a.id !== article.id).slice(0, limit);
}

export async function searchNews(query) {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];

  const local = (await getAllNews()).filter((a) => {
    const haystack = `${a.title} ${a.summary} ${a.source}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
  const remote = await fetchNewsData(`q=${encodeURIComponent(query)}`, "top");

  const titleHits = (a) => terms.filter((t) => a.title.toLowerCase().includes(t)).length;
  return dedupeAndSort([...local, ...remote])
    .sort((a, b) => titleHits(b) - titleHits(a))
    .slice(0, 40);
}
