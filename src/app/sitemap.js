import { CATEGORIES } from "@/lib/categories";
import { getAllNews } from "@/lib/news";
import { localePath } from "@/lib/i18n";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// A page that exists in both languages, listed once per language with links to each other.
const both = (path, extra) =>
  ["en", "bn"].map((lang) => ({
    url: `${base}${localePath(lang, path)}`,
    alternates: { languages: { en: `${base}${path}`, bn: `${base}${localePath("bn", path)}` } },
    ...extra,
  }));

export default async function sitemap() {
  const stories = (await getAllNews()).slice(0, 300);
  return [
    ...both("/", { changeFrequency: "hourly", priority: 1 }),
    ...CATEGORIES.flatMap((c) => both(`/category/${c.slug}`, { changeFrequency: "hourly", priority: 0.8 })),
    ...both("/about", { changeFrequency: "monthly", priority: 0.3 }),
    // Each story under its own language's site.
    ...stories.map((s) => ({
      url: `${base}${localePath(s.lang, `/news/${s.slug}`)}`,
      lastModified: s.publishedAt ?? undefined,
      changeFrequency: "daily",
      priority: 0.6,
    })),
  ];
}
