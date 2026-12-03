import { getCategoryNews } from "@/lib/news";
import { LeadStory, StoryCard, StoryLine, StoryRow } from "@/components/news/ArticleCard";
import SectionBlock, { pickStories } from "@/components/news/SectionBlock";
import EmptyState from "@/components/news/EmptyState";
import LocalToday from "@/components/local/LocalToday";
import { getDictionary } from "@/lib/i18n/server";

// Front-page sections, top to bottom.
const SECTIONS = [
  { slug: "bangladesh", layout: "feature", count: 5, withImage: 1 },
  { slug: "world", layout: "grid", count: 4, withImage: 4 },
  { slug: "business", layout: "feature", count: 5, withImage: 1 },
  { slug: "technology", layout: "grid", count: 4, withImage: 4 },
  { slug: "sports", layout: "feature", count: 5, withImage: 1 },
  { slug: "entertainment", layout: "grid", count: 4, withImage: 4 },
  { slug: "science", layout: "list", count: 5, withImage: 0 },
  { slug: "health", layout: "list", count: 5, withImage: 0 },
];

// The same front page in both languages; the Bangla one is filled from Bangla publishers.
export default async function HomePage() {
  const t = await getDictionary();
  const [top, ...sectionPools] = await Promise.all([
    getCategoryNews("top", t.lang),
    ...SECTIONS.map((s) => getCategoryNews(s.slug, t.lang)),
  ]);
  if (!top.length) return <EmptyState />;

  // Each story appears once on the page: earlier slots get first pick.
  const used = new Set();
  const [lead] = pickStories(top, used, { count: 1, withImage: 1 });
  const secondary = pickStories(top, used, { count: 2, withImage: 2 });
  const latest = pickStories(top, used, { count: 7 });
  const moreTop = pickStories(top, used, { count: 4 });

  const sections = SECTIONS.map((s, i) => ({
    ...s,
    stories: pickStories(sectionPools[i], used, s),
  }));
  const main = sections.filter((s) => s.layout !== "list");
  const compact = sections.filter((s) => s.layout === "list");

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <h1 className="sr-only">{t.news.topStories}</h1>

      {/* Above the fold */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <LeadStory article={lead} />
        </div>

        <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1 lg:border-l lg:border-rule lg:pl-6">
          {secondary.map((s) => (
            <StoryCard key={s.id} article={s} />
          ))}
        </div>

        <aside className="lg:col-span-3 lg:border-l lg:border-rule lg:pl-6" aria-label={t.news.latestNews}>
          <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
            <span className="size-2 rounded-full bg-accent" /> {t.news.latest}
          </h2>
          <ol className="space-y-5">
            {latest.map((s, i) => (
              <li key={s.id}>
                <StoryLine article={s} index={i} />
              </li>
            ))}
          </ol>
        </aside>
      </section>

      {moreTop.length > 0 && (
        <section className="mt-10 grid gap-6 border-t border-rule pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-rule lg:[&>*]:px-5 lg:[&>*:first-child]:pl-0 lg:[&>*:last-child]:pr-0">
          {moreTop.map((s) => (
            <StoryRow key={s.id} article={s} showImage={false} />
          ))}
        </section>
      )}

      <div className="mt-14">
        <LocalToday />
      </div>

      <div className="mt-16 space-y-16">
        {main.map((s) => (
          <SectionBlock key={s.slug} slug={s.slug} stories={s.stories} layout={s.layout} />
        ))}
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-10">
          {compact.map((s) => (
            <SectionBlock key={s.slug} slug={s.slug} stories={s.stories} layout="list" />
          ))}
        </div>
      </div>
    </div>
  );
}
