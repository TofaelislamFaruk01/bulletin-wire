import { CATEGORIES } from "@/lib/categories";
import { getAllNews } from "@/lib/news";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap() {
  const stories = (await getAllNews()).slice(0, 200);
  return [
    { url: base, changeFrequency: "hourly", priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: "hourly", priority: 0.8 })),
    { url: `${base}/bangla`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.3 },
    ...stories.map((s) => ({
      url: `${base}/news/${s.slug}`,
      lastModified: s.publishedAt ?? undefined,
      changeFrequency: "daily",
      priority: 0.6,
    })),
  ];
}
