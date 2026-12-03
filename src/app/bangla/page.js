import { BANGLA_EDITION } from "@/lib/categories";
import { getCategoryNews } from "@/lib/news";
import { LeadStory, StoryCard, StoryLine, StoryRow } from "@/components/news/ArticleCard";
import { pickStories } from "@/components/news/SectionBlock";
import EmptyState from "@/components/news/EmptyState";

export const metadata = {
  title: "বাংলা সংস্করণ: সর্বশেষ খবর",
  description: BANGLA_EDITION.description,
  alternates: { canonical: "/bangla" },
  openGraph: { locale: "bn_BD" },
};

export default async function BanglaPage() {
  const stories = await getCategoryNews(BANGLA_EDITION.slug);

  if (!stories.length) {
    return (
      <EmptyState
        title="এই মুহূর্তে খবর পাওয়া যাচ্ছে না"
        message="আমাদের খবরের উৎসগুলোতে পৌঁছানো যাচ্ছে না। কয়েক মিনিট পর আবার চেষ্টা করুন।"
        action={{ href: "/", label: "English edition" }}
      />
    );
  }

  const used = new Set();
  const [lead] = pickStories(stories, used, { count: 1, withImage: 1 });
  const secondary = pickStories(stories, used, { count: 2, withImage: 2 });
  const latest = pickStories(stories, used, { count: 7 });
  const grid = pickStories(stories, used, { count: 8, withImage: 8 }).filter((s) => s.image);
  const more = pickStories(stories, used, { count: 12 });

  return (
    <div lang="bn" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-2 border-b border-rule pb-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-accent">বাংলা সংস্করণ</p>
          <h1 className="mt-1 font-serif text-3xl font-bold sm:text-4xl">আজকের প্রধান খবর</h1>
        </div>
        <p className="text-sm text-muted">প্রথম আলো ও বিবিসি বাংলা থেকে</p>
      </header>

      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <LeadStory article={lead} />
        </div>
        <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1 lg:border-l lg:border-rule lg:pl-6">
          {secondary.map((s) => (
            <StoryCard key={s.id} article={s} />
          ))}
        </div>
        <aside className="lg:col-span-3 lg:border-l lg:border-rule lg:pl-6" aria-label="সর্বশেষ">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <span className="size-2 rounded-full bg-accent" /> সর্বশেষ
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

      {grid.length > 0 && (
        <section className="mt-16" aria-label="আরও খবর">
          <h2 className="mb-6 border-t-2 border-ink pt-3 font-serif text-2xl font-bold">আরও খবর</h2>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {grid.map((s) => (
              <StoryCard key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="mt-14 border-t border-rule pt-8" aria-label="অন্যান্য শিরোনাম">
          <h2 className="mb-6 text-sm font-bold">অন্যান্য শিরোনাম</h2>
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {more.map((s) => (
              <StoryRow key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
