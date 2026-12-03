import { notFound } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { getCategoryNews } from "@/lib/news";
import { StoryCard, StoryLine, StoryRow } from "@/components/news/ArticleCard";
import EmptyState from "@/components/news/EmptyState";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!CATEGORIES.includes(category)) return { title: "Section not found" };
  return {
    title: `${category.name} news`,
    description: `Latest ${category.name.toLowerCase()} news. ${category.description}`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!CATEGORIES.includes(category)) notFound();

  const stories = await getCategoryNews(slug);

  const withImages = stories.filter((s) => s.image);
  const lead = withImages[0] ?? stories[0];
  const side = stories.filter((s) => s.id !== lead?.id).slice(0, 4);
  const shown = new Set([lead?.id, ...side.map((s) => s.id)]);
  const rest = stories.filter((s) => !shown.has(s.id));
  const gridStories = rest.filter((s) => s.image).slice(0, 12);
  const gridIds = new Set(gridStories.map((s) => s.id));
  const textOnly = rest.filter((s) => !gridIds.has(s.id)).slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <header className="mb-10 border-b border-rule pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Section</p>
        <h1 className="mt-1 font-serif text-4xl font-bold tracking-tight sm:text-5xl">{category.name}</h1>
        <p className="mt-2 max-w-2xl text-muted">{category.description}</p>
      </header>

      {!lead ? (
        <EmptyState title={`No ${category.name.toLowerCase()} stories right now`} />
      ) : (
        <>
          <section className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <StoryCard article={lead} size="lg" kicker={false} />
            </div>
            <div className="divide-y divide-rule lg:col-span-4 lg:border-l lg:border-rule lg:pl-6 [&>*]:py-4 [&>*:first-child]:pt-0">
              {side.map((s) => (
                <StoryRow key={s.id} article={s} kicker={false} />
              ))}
            </div>
          </section>

          {gridStories.length > 0 && (
            <section className="mt-14 border-t-2 border-ink pt-8" aria-label={`More ${category.name} stories`}>
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {gridStories.map((s) => (
                  <StoryCard key={s.id} article={s} showSummary kicker={false} />
                ))}
              </div>
            </section>
          )}

          {textOnly.length > 0 && (
            <section className="mt-14 border-t border-rule pt-8" aria-label="More headlines">
              <h2 className="mb-6 text-xs font-bold uppercase tracking-widest">More headlines</h2>
              <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                {textOnly.map((s) => (
                  <li key={s.id}>
                    <StoryLine article={s} />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
}
