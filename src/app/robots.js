const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/bookmarks", "/login", "/register", "/bn/bookmarks", "/history", "/bn/history", "/bn/login", "/bn/register"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
