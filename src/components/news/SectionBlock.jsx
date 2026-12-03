import { SectionHeading, StoryCard, StoryRow } from "./ArticleCard";
import { getDictionary } from "@/lib/i18n/server";

/**
 * One front-page section. The page picks the stories, so none repeats across sections.
 * Layouts:
 *  - "feature": one big story, a column of headlines beside it (needs 5 stories)
 *  - "grid":    four equal cards (needs 4)
 *  - "list":    five headlines with thumbnails (needs 5)
 */
export default async function SectionBlock({ slug, stories, layout = "feature" }) {
  if (!stories.length) return null;
  const t = await getDictionary();
  const category = t.categories[slug];
  const heading = <SectionHeading title={category.name} href={`/category/${slug}`} moreLabel={t.news.more} />;

  if (layout === "grid") {
    return (
      <section aria-label={category.name}>
        {heading}
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {stories.map((s) => (
            <StoryCard key={s.id} article={s} kicker={false} />
          ))}
        </div>
      </section>
    );
  }

  if (layout === "list") {
    return (
      <section aria-label={category.name}>
        {heading}
        <div className="divide-y divide-rule [&>*]:py-4 [&>*:first-child]:pt-0">
          {stories.map((s) => (
            <StoryRow key={s.id} article={s} kicker={false} />
          ))}
        </div>
      </section>
    );
  }

  const [lead, ...rest] = stories;
  return (
    <section aria-label={category.name}>
      {heading}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <StoryCard article={lead} size="lg" kicker={false} />
        </div>
        <div className="divide-y divide-rule lg:col-span-5 [&>*]:py-4 [&>*:first-child]:pt-0">
          {rest.map((s) => (
            <StoryRow key={s.id} article={s} kicker={false} />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Picks `count` stories not already used on the page, preferring ones with images
 * for the slots that show a picture. Marks the picks as used.
 */
export function pickStories(pool, used, { count, withImage = 0 }) {
  const fresh = pool.filter((s) => !used.has(s.id));
  const imaged = fresh.filter((s) => s.image).slice(0, withImage);
  const imagedIds = new Set(imaged.map((s) => s.id));
  const picks = [...imaged, ...fresh.filter((s) => !imagedIds.has(s.id))].slice(0, count);
  picks.forEach((s) => used.add(s.id));
  return picks;
}
