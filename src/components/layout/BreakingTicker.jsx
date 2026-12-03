import Link from "@/components/i18n/Link";
import { getCategoryNews } from "@/lib/news";
import { getDictionary } from "@/lib/i18n/server";
import JustInBanner from "./JustInBanner";

export default async function BreakingTicker() {
  const t = await getDictionary();
  const stories = (await getCategoryNews("top", t.lang)).slice(0, 10);
  if (!stories.length) return null;

  // The list is rendered twice so the loop scrolls without a gap.
  const items = (hidden) =>
    stories.map((s) => (
      <li key={`${hidden ? "b" : "a"}-${s.id}`} className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
        <span className="mx-5 size-1.5 rounded-full bg-accent" />
        <Link href={`/news/${s.slug}`} tabIndex={hidden ? -1 : undefined} className="whitespace-nowrap hover:underline">
          {s.title}
        </Link>
      </li>
    ));

  return (
    <div className="ticker border-b border-rule bg-surface">
      <div className="mx-auto flex max-w-7xl items-stretch">
        <span className="z-10 flex shrink-0 items-center gap-2 bg-accent px-3 text-[11px] font-bold uppercase tracking-widest text-accent-ink sm:px-4">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-ink opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-accent-ink" />
          </span>
          {t.news.latest}
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden py-2.5 text-sm">
          <ul className="ticker-track flex w-max">
            {items(false)}
            {items(true)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** The newest story, for the "Just in" alert (the browser decides whether it is fresh enough). */
export async function LatestAlert() {
  const t = await getDictionary();
  const [newest] = await getCategoryNews("top", t.lang);
  if (!newest) return null;
  const { id, slug, title, lang, publishedAt } = newest;
  return <JustInBanner story={{ id, slug, title, lang, publishedAt }} />;
}
