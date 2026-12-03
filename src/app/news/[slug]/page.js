import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock } from "lucide-react";
import { getCategory } from "@/lib/categories";
import { getAllNews, getArticle, getCategoryNews, getRelatedNews } from "@/lib/news";
import { readingTime, toBanglaDigits } from "@/lib/utils";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import { SectionHeading, StoryCard, StoryLine } from "@/components/news/ArticleCard";
import ShareButtons from "@/components/news/ShareButtons";
import BookmarkButton from "@/components/news/BookmarkButton";
import ReadingProgress from "@/components/news/ReadingProgress";
import TextSizeControl from "@/components/news/TextSizeControl";

const LABELS = {
  en: {
    home: "Home",
    read: (n) => `${n} min read`,
    photo: "Photo",
    continue: "Continue reading",
    reportedBy: (s) => `This story was reported by ${s}. Read the full article on their website.`,
    readFull: (s) => `Read full story on ${s}`,
    latest: "Latest news",
    more: (c) => (c ? `More in ${c}` : "More stories"),
    smaller: "Smaller text",
    larger: "Larger text",
  },
  bn: {
    home: "প্রচ্ছদ",
    read: (n) => `${toBanglaDigits(n)} মিনিটে পড়ুন`,
    photo: "ছবি",
    continue: "আরও পড়ুন",
    reportedBy: (s) => `খবরটি প্রকাশ করেছে ${s}। পুরো প্রতিবেদন তাদের ওয়েবসাইটে পড়ুন।`,
    readFull: (s) => `${s}-এ পুরো খবর পড়ুন`,
    latest: "সর্বশেষ খবর",
    more: () => "আরও খবর",
    smaller: "লেখা ছোট করুন",
    larger: "লেখা বড় করুন",
  },
};

// Prerender today's top stories; any other story is rendered on its first visit, then cached.
export async function generateStaticParams() {
  const all = await getAllNews();
  const slugs = all.slice(0, 24).map((a) => ({ slug: a.slug }));
  return slugs.length ? slugs : [{ slug: "placeholder-0" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Story not found" };
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/news/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: `/news/${article.slug}`,
      locale: article.lang === "bn" ? "bn_BD" : "en_US",
      publishedTime: article.publishedAt ?? undefined,
      images: article.image ? [{ url: article.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: article.image ? [article.image] : undefined,
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const bangla = article.lang === "bn";
  const t = LABELS[bangla ? "bn" : "en"];
  const category = getCategory(article.category);
  const section = category && !["top", "bangla"].includes(category.slug) ? category : null;
  const [related, latest] = await Promise.all([
    getRelatedNews(article, 4),
    getCategoryNews(bangla ? "bangla" : "top"),
  ]);
  const sidebar = latest.filter((a) => a.id !== article.id).slice(0, 6);
  // A drop cap only suits a paragraph long enough to wrap around it.
  const dropCap = !bangla && article.summary.split(/\s+/).length >= 25;

  // Structured data, so search engines show it as a news article.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    inLanguage: bangla ? "bn" : "en",
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt ?? undefined,
    author: article.author ? [{ "@type": "Person", name: article.author }] : undefined,
    publisher: { "@type": "Organization", name: article.source },
    isBasedOn: article.link,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6" lang={bangla ? "bn" : undefined}>
      <ReadingProgress targetId="story" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="grid gap-12 lg:grid-cols-12">
        <article id="story" className="lg:col-span-8">
          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" aria-label="Breadcrumb">
            <Link href={bangla ? "/bangla" : "/"} className="text-faint hover:text-ink">
              {t.home}
            </Link>
            {section && (
              <>
                <span className="text-faint">/</span>
                <Link href={`/category/${section.slug}`} className="text-accent hover:underline">
                  {section.name}
                </Link>
              </>
            )}
          </nav>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
            {article.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-rule py-4">
            <div className="text-sm">
              <p className="font-semibold">
                {article.author ? `${article.author}, ` : ""}
                <span className="text-accent">{article.source}</span>
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-faint">
                <TimeAgo iso={article.publishedAt} lang={article.lang} />
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" /> {t.read(readingTime(article.summary))}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <TextSizeControl labels={{ smaller: t.smaller, larger: t.larger }} />
              <BookmarkButton article={article} />
              <ShareButtons title={article.title} />
            </div>
          </div>

          {article.image && (
            <figure className="mt-8">
              <NewsImage src={article.image} alt={article.title} priority className="aspect-[16/9] w-full" />
              <figcaption className="mt-2 text-xs text-faint">
                {t.photo}: {article.source}
              </figcaption>
            </figure>
          )}

          <div className="mt-8 max-w-[68ch]">
            {article.summary && (
              <p
                className={`font-serif leading-relaxed ${
                  dropCap
                    ? "first-letter:float-left first-letter:mr-1 first-letter:pt-1 first-letter:font-serif first-letter:text-[3.6em] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-accent"
                    : ""
                }`}
                style={{ fontSize: "calc(1.25rem * var(--article-scale, 1))" }}
              >
                {article.summary}
              </p>
            )}

            <div className="mt-10 rounded-2xl border border-rule bg-surface p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-faint">{t.continue}</p>
              <p className="mt-2 font-serif text-xl font-semibold">{t.reportedBy(article.source)}</p>
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:opacity-90"
              >
                {t.readFull(article.source)} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        <aside className="lg:col-span-4" aria-label={t.latest}>
          <div className="lg:sticky lg:top-24">
            <h2 className="mb-5 flex items-center gap-2 border-t-2 border-ink pt-3 text-xs font-bold uppercase tracking-widest">
              <span className="size-2 rounded-full bg-accent" /> {t.latest}
            </h2>
            <ol className="space-y-5">
              {sidebar.map((s, i) => (
                <li key={s.id}>
                  <StoryLine article={s} index={i} />
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-label={t.more(section?.name)}>
          <SectionHeading title={t.more(section?.name)} href={section ? `/category/${section.slug}` : undefined} />
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((s) => (
              <StoryCard key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
