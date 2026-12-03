import { Inter, Source_Serif_4, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import Header from "@/components/layout/Header";
import BreakingTicker from "@/components/layout/BreakingTicker";
import Footer from "@/components/layout/Footer";
import { themeScript } from "@/lib/theme-script";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif-display", style: ["normal", "italic"] });
const masthead = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-unifraktur" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "The Bulletin Wire: Latest news from Bangladesh and the world",
    template: "%s | The Bulletin Wire",
  },
  description:
    "Breaking news and top stories from Bangladesh and around the world: politics, business, technology, sports, science and culture.",
  openGraph: {
    type: "website",
    siteName: "The Bulletin Wire",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1013" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${serif.variable} ${masthead.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <AuthProvider>
          <Header />
          <BreakingTicker />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
