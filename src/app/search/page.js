import { Suspense } from "react";
import Form from "next/form";
import { Search } from "lucide-react";
import { searchNews } from "@/lib/news";
import { StoryRow } from "@/components/news/ArticleCard";

export const metadata = {
  title: "Search",
  robots: { index: false },
};

const SUGGESTIONS = ["Dhaka", "Cricket", "Economy", "AI", "Climate", "Election"];

function SearchBox({ defaultValue = "" }) {
  return (
    <Form action="/search" className="relative">
      <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-faint" />
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search headlines, topics, places…"
        aria-label="Search news"
        className="w-full rounded-full border-2 border-rule bg-surface py-4 pl-14 pr-32 text-lg outline-none transition focus:border-ink"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:opacity-85"
      >
        Search
      </button>
    </Form>
  );
}

async function Results({ searchParams }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 100);
  const results = query ? await searchNews(query) : [];

  return (
    <>
      <SearchBox defaultValue={query} />

      {!query && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-faint">Try:</span>
          {SUGGESTIONS.map((s) => (
            <a
              key={s}
              href={`/search?q=${encodeURIComponent(s)}`}
              className="rounded-full border border-rule px-3 py-1 text-muted hover:border-ink hover:text-ink"
            >
              {s}
            </a>
          ))}
        </div>
      )}

      {query && (
        <section className="mt-10" aria-live="polite">
          <p className="mb-6 text-sm text-muted">
            {results.length ? (
              <>
                {results.length} {results.length === 1 ? "result" : "results"} for <strong className="text-ink">“{query}”</strong>
              </>
            ) : (
              <>
                No stories match <strong className="text-ink">“{query}”</strong>. Try a shorter or different word.
              </>
            )}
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

export default function SearchPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <h1 className="mb-8 text-center font-serif text-4xl font-bold tracking-tight">Search the news</h1>
      <Suspense
        fallback={
          <>
            <SearchBox />
            <div className="mt-10 space-y-4" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded bg-rule" />
              ))}
            </div>
          </>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
