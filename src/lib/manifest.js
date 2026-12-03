import { dictionaryFor, localePath } from "@/lib/i18n";
import { BRAND } from "@/lib/brand-font";

/**
 * The web app manifest for one edition, so the site can be installed like an app.
 * Each edition is its own app (its own `id`): installed from /bn, it opens in Bangla.
 */
export function webManifest(lang) {
  const t = dictionaryFor(lang);
  const home = localePath(lang, "/");
  return Response.json(
    {
      id: home,
      name: t.site.name,
      short_name: "Bulletin Wire",
      description: t.site.description,
      lang,
      dir: "ltr",
      start_url: home,
      scope: "/",
      display: "standalone",
      background_color: BRAND.paper,
      theme_color: BRAND.paper,
      icons: [
        { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
        { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
      shortcuts: [
        { name: t.search.title, url: localePath(lang, "/search") },
        { name: t.bookmarks.title, url: localePath(lang, "/bookmarks") },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  );
}
