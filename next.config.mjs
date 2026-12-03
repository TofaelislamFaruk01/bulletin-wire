/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // News feeds: refetched at most every 10 minutes, so free API quotas last.
    news: {
      stale: 300, // browsers reuse a page for 5 minutes
      revalidate: 600, // the server refreshes feeds every 10 minutes
      expire: 86400, // never serve anything older than a day
    },
  },
  serverExternalPackages: ["firebase-admin"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
