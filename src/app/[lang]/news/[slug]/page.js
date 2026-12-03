import Link from "@/components/i18n/Link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock } from "lucide-react";
import { isSection } from "@/lib/categories";
import { getArticle, getCategoryNews, getRelatedNews } from "@/lib/news";
import { readingTime } from "@/lib/utils";
import { dictionaryFor, fmt, formatNumber, localePath } from "@/lib/i18n";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import { SectionHeading, StoryCard, StoryLine } from "@/components/news/ArticleCard";
import ShareButtons from "@/components/news/ShareButtons";
import BookmarkButton from "@/components/news/BookmarkButton";
import ReadingProgress from "@/components/news/ReadingProgress";
import RecordRead from "@/components/news/RecordRead";
import TextSizeControl from "@/components/news/TextSizeControl";

// Prerender today's top stories in each language; any other story is rendered on its first visit, then cached.
export async function generateStaticParams({ params }) {
  const { lang } = await params; // works whether params is an object or a promise
  const top = await getCategoryNews("top", lang);
  const slugs = top.slice(0, 24).map((a) => ({ slug: a.slug }));
  return slugs.length ? slugs : [{ slug: "placeholder-0" }];
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: dictionaryFor(lang).article.notFoundTitle };
  const path = `/news/${article.slug}`;
  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical: localePath(lang, path),
      languages: { en: path, bn: localePath("bn", path) },
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: localePath(lang, path),
      locale: dictionaryFor(article.lang).site.ogLocale,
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
  const { lang, slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  // The page speaks the reader's language; the story keeps its own (lang="bn" or "en").
  const t = dictionaryFor(lang);
  const section = isSection(article.category) ? { slug: article.category, ...t.categories[article.category] } : null;
  const [related, latest] = await Promise.all([getRelatedNews(article, 4), getCategoryNews("top", lang)]);
  const sidebar = latest.filter((a) => a.id !== article.id).slice(0, 6);
  // A drop cap only suits an English paragraph long enough to wrap around it.
  const dropCap = article.lang === "en" && article.summary.split(/\s+/).length >= 25;
  const moreTitle = section ? fmt(t.article.moreIn, { section: section.name }) : t.news.moreStories;

  // Structured data, so search engines show it as a news article.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    inLanguage: article.lang,
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt ?? undefined,
    author: article.author ? [{ "@type": "Person", name: article.author }] : undefined,
    publisher: { "@type": "Organization", name: article.source },
    isBasedOn: article.link,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <ReadingProgress targetId="story" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="grid gap-12 lg:grid-cols-12">
        <article id="story" className="lg:col-span-8">
          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" aria-label={t.article.breadcrumb}>
            <Link href="/" className="text-faint hover:text-ink">
              {t.nav.home}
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

          <h1 lang={article.lang} className="mt-4 font-serif text-3xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
            {article.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-rule py-4">
            <div className="text-sm">
              <p lang={article.lang} className="font-semibold">
                {article.author ? `${article.author}, ` : ""}
                <span className="text-accent">{article.source}</span>
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-faint">
                <TimeAgo iso={article.publishedAt} />
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" /> {fmt(t.article.minRead, { n: formatNumber(readingTime(article.summary), lang) })}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <TextSizeControl />
              <BookmarkButton article={article} />
              <RecordRead article={article} />
              <ShareButtons title={article.title} />
            </div>
          </div>

          {article.image && (
            <figure className="mt-8">
              <NewsImage src={article.image} alt={article.title} priority className="aspect-[16/9] w-full" />
              <figcaption className="mt-2 text-xs text-faint">
                {t.article.photo}: {article.source}
              </figcaption>
            </figure>
          )}

          <div className="mt-8 max-w-[68ch]">
            {article.summary && (
              <p
                lang={article.lang}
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
              <p className="text-xs font-semibold uppercase tracking-widest text-faint">{t.article.continue}</p>
              <p className="mt-2 font-serif text-xl font-semibold">{fmt(t.article.reportedBy, { source: article.source })}</p>
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:opacity-90"
              >
                {fmt(t.article.readFull, { source: article.source })} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        <aside className="lg:col-span-4" aria-label={t.news.latestNews}>
          <div className="lg:sticky lg:top-24">
            <h2 className="mb-5 flex items-center gap-2 border-t-2 border-ink pt-3 text-xs font-bold uppercase tracking-widest">
              <span className="size-2 rounded-full bg-accent" /> {t.news.latestNews}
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
        <section className="mt-20" aria-label={moreTitle}>
          <SectionHeading title={moreTitle} href={section ? `/category/${section.slug}` : undefined} moreLabel={t.news.more} />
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
