import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { XMLParser } from "fast-xml-parser";
import { CATEGORIES, TOP_STORIES, getCategory } from "./categories";
import { hashString, idFromSlug, slugify, stripHtml, truncateWords } from "./utils";

/**
 * Article shape used everywhere in the app:
 * { id, slug, title, summary, image, link, source, author, category, publishedAt }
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

function makeArticle({ title, summary, image, link, source, author, category, publishedAt }) {
  const id = hashString(link);
  return {
    id,
    slug: `${slugify(title) || "story"}-${id}`,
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

function parseRss(body, source, category) {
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
        category,
        publishedAt: toIso(text(item.pubDate) || text(item["dc:date"])),
      });
    })
    .filter(Boolean);
}

async function fetchFeed(source, category) {
  try {
    const res = await fetch(source.url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseRss(await res.text(), source, category);
  } catch (error) {
    console.warn(`[news] ${source.name} feed failed (${source.url}): ${error.message}`);
    return [];
  }
}

// NewsData.io dates look like "2026-12-03 07:36:51" and are UTC.
function newsDataDate(value) {
  return value ? toIso(value.replace(" ", "T") + "Z") : null;
}

async function fetchNewsData(query, category) {
  const key = process.env.NEWSDATA_API_KEY;
  if (!key) return [];
  try {
    const url = `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(key)}&language=en&removeduplicate=1&${query}`;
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
          category,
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
    const titleKey = slugify(article.title);
    if (seenIds.has(article.id) || seenTitles.has(titleKey)) continue;
    seenIds.add(article.id);
    seenTitles.add(titleKey);
    unique.push(article);
  }
  return unique.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

/** Latest stories for one section ("top" for the front page). Cached for 10 minutes. */
export async function getCategoryNews(slug) {
  "use cache";
  cacheLife("news");
  cacheTag("news", `news-${slug}`);

  const category = getCategory(slug);
  if (!category) return [];

  const results = await Promise.all([
    ...category.sources.map((source) => fetchFeed(source, slug)),
    fetchNewsData(category.newsdata, slug),
  ]);
  return dedupeAndSort(results.flat()).slice(0, MAX_PER_CATEGORY);
}

/** Every story we currently know about. Section stories win over front-page copies. */
export async function getAllNews() {
  "use cache";
  cacheLife("news");
  cacheTag("news");

  const lists = await Promise.all([...CATEGORIES.map((c) => getCategoryNews(c.slug)), getCategoryNews(TOP_STORIES.slug)]);
  return dedupeAndSort(lists.flat());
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

  const pool = await getCategoryNews(article.category);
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
