import { Suspense } from "react";
import Form from "next/form";
import { Search } from "lucide-react";
import { searchNews } from "@/lib/news";
import { StoryRow } from "@/components/news/ArticleCard";
import Link from "@/components/i18n/Link";
import { alternates, dictionaryFor, formatNumber, localePath, rich } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: dictionaryFor(lang).search.metaTitle,
    alternates: alternates(lang, "/search"),
    robots: { index: false },
  };
}

function SearchBox({ t, defaultValue = "" }) {
  return (
    <Form action={localePath(t.lang, "/search")} className="relative">
      <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-faint" />
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={t.search.placeholder}
        aria-label={t.search.label}
        className="w-full rounded-full border-2 border-rule bg-surface py-4 pl-14 pr-32 text-lg outline-none transition focus:border-ink"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:opacity-85"
      >
        {t.search.button}
      </button>
    </Form>
  );
}

async function Results({ t, searchParams }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 100);
  // Stories in the reader's language first, then the rest.
  const found = query ? await searchNews(query) : [];
  const results = [...found.filter((a) => a.lang === t.lang), ...found.filter((a) => a.lang !== t.lang)];
  const quoted = <strong className="text-ink">“{query}”</strong>;

  return (
    <>
      <SearchBox t={t} defaultValue={query} />

      {!query && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-faint">{t.search.try}</span>
          {t.search.suggestions.map((s) => (
            <Link
              key={s}
              href={`/search?q=${encodeURIComponent(s)}`}
              className="rounded-full border border-rule px-3 py-1 text-muted hover:border-ink hover:text-ink"
            >
              {s}
            </Link>
          ))}
        </div>
      )}

      {query && (
        <section className="mt-10" aria-live="polite">
          <p className="mb-6 text-sm text-muted">
            {rich(
              results.length === 0 ? t.search.none : results.length === 1 ? t.search.resultsOne : t.search.resultsMany,
              { q: quoted, n: formatNumber(results.length, t.lang) }
            ).map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </p>
          <div className="divide-y divide-rule [&>*]:py-5 [&>*:first-child]:pt-0">
            {results.map((s) => (
              <StoryRow key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default async function SearchPage({ params, searchParams }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <h1 className="mb-8 text-center font-serif text-4xl font-bold tracking-tight">{t.search.title}</h1>
      <Suspense
        fallback={
          <>
            <SearchBox t={t} />
            <div className="mt-10 space-y-4" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded bg-rule" />
              ))}
            </div>
          </>
        }
      >
        <Results t={t} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
