import { Inter, Noto_Sans_Bengali, Noto_Serif_Bengali, Source_Serif_4, UnifrakturMaguntia } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import Header from "@/components/layout/Header";
import BreakingTicker, { LatestAlert } from "@/components/layout/BreakingTicker";
import TrendingBar from "@/components/layout/TrendingBar";
import BackToTop from "@/components/BackToTop";
import ServiceWorker from "@/components/ServiceWorker";
import Footer from "@/components/layout/Footer";
import { themeScript } from "@/lib/theme-script";
import { LOCALES, alternates, dictionaryFor, hasLocale } from "@/lib/i18n";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// No italic file (about 50 KB): italics appear only in the masthead tagline, and browsers slant the regular face for it.
// Not preloaded: the Bangla site never uses it, and English pages find it in the CSS before the first paint.
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif-display", preload: false });
const masthead = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-unifraktur" });
// Bangla type: used by the whole Bangla site, and by Bangla text anywhere else.
// Noto Sans Bengali: clear digits (Hind Siliguri draws "১" as a small hook that reads oddly).
const banglaSans = Noto_Sans_Bengali({ subsets: ["bengali"], weight: ["400", "500", "600"], variable: "--font-bn-sans", preload: false });
const banglaSerif = Noto_Serif_Bengali({ subsets: ["bengali"], weight: ["600", "700"], variable: "--font-bn-serif", preload: false });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Both languages are prerendered; anything else is a 404.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.site.title, template: `%s | ${t.site.name}` },
    description: t.site.description,
    alternates: alternates(lang, "/"),
    openGraph: { type: "website", siteName: t.site.name, locale: t.site.ogLocale },
    twitter: { card: "summary_large_image" },
    // Installable as an app; each edition has its own manifest, so it opens in its own language.
    manifest: lang === "bn" ? "/manifest-bn.webmanifest" : "/manifest.webmanifest",
    appleWebApp: { capable: true, title: t.site.name, statusBarStyle: "default" },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1013" },
  ],
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = dictionaryFor(lang);

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${inter.variable} ${serif.variable} ${masthead.variable} ${banglaSans.variable} ${banglaSerif.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* Browser extensions often add attributes to <body>; that is not a real mismatch. */}
      <body className="flex min-h-screen flex-col font-sans" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          {t.site.skip}
        </a>
        <LocaleProvider lang={lang}>
          <AuthProvider>
            <Header />
            <LatestAlert />
            <BreakingTicker />
            <TrendingBar />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
            <BackToTop />
            <ServiceWorker />
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
