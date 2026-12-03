import Link from "next/link";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import { getCategory } from "@/lib/categories";

const href = (article) => `/news/${article.slug}`;

export function Kicker({ article, className = "" }) {
  const category = getCategory(article.category);
  if (!category || category.slug === "top" || category.lang) return null;
  return (
    <span className={`text-[11px] font-bold uppercase tracking-widest text-accent ${className}`}>{category.name}</span>
  );
}

export function Meta({ article, className = "" }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-xs text-faint ${className}`}>
      <span className="font-medium text-muted">{article.source}</span>
      {article.publishedAt && (
        <>
          <span aria-hidden="true">·</span>
          <TimeAgo iso={article.publishedAt} lang={article.lang} />
        </>
      )}
    </p>
  );
}

/** The front-page hero: biggest image and headline on the page. */
export function LeadStory({ article }) {
  return (
    <article className="group" lang={article.lang === "bn" ? "bn" : undefined}>
      <Link href={href(article)} className="block">
        <div className="overflow-hidden">
          <NewsImage
            src={article.image}
            alt={article.title}
            priority
            className="aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
        <div className="mt-4">
          <Kicker article={article} />
          <h2 className="mt-1 font-serif text-3xl font-bold leading-[1.12] tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]">
            <span className="headline-link">{article.title}</span>
          </h2>
          {article.summary && (
            <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted line-clamp-3">{article.summary}</p>
          )}
          <Meta article={article} className="mt-3" />
        </div>
      </Link>
    </article>
  );
}

/** Image on top, headline below. `size="lg"` for the first story in a section. */
export function StoryCard({ article, size = "md", showSummary = false, kicker = true }) {
  const large = size === "lg";
  return (
    <article className="group" lang={article.lang === "bn" ? "bn" : undefined}>
      <Link href={href(article)} className="block">
        <div className="overflow-hidden">
          <NewsImage
            src={article.image}
            alt={article.title}
            className="aspect-[3/2] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="mt-3">
          {kicker && <Kicker article={article} />}
          <h3
            className={`mt-1 font-serif font-bold leading-snug tracking-tight text-pretty ${
              large ? "text-2xl lg:text-[1.75rem] lg:leading-tight" : "text-lg"
            }`}
          >
            <span className="headline-link">{article.title}</span>
          </h3>
          {(showSummary || large) && article.summary && (
            <p className="mt-2 text-[15px] leading-relaxed text-muted line-clamp-3">{article.summary}</p>
          )}
          <Meta article={article} className="mt-2" />
        </div>
      </Link>
    </article>
  );
}

/** Headline on the left, small thumbnail on the right. */
export function StoryRow({ article, showImage = true, kicker = true }) {
  return (
    <article className="group" lang={article.lang === "bn" ? "bn" : undefined}>
      <Link href={href(article)} className="flex gap-4">
        <div className="min-w-0 flex-1">
          {kicker && <Kicker article={article} />}
          <h3 className="mt-0.5 font-serif text-[17px] font-bold leading-snug text-pretty">
            <span className="headline-link">{article.title}</span>
          </h3>
          <Meta article={article} className="mt-1.5" />
        </div>
        {showImage && article.image && (
          <NewsImage src={article.image} alt="" className="aspect-square w-20 shrink-0 sm:aspect-[4/3] sm:w-28" />
        )}
      </Link>
    </article>
  );
}

/** Text-only numbered line for "Latest" lists. */
export function StoryLine({ article, index }) {
  return (
    <article className="group" lang={article.lang === "bn" ? "bn" : undefined}>
      <Link href={href(article)} className="flex gap-3">
        {index != null && (
          <span className="w-7 shrink-0 font-serif text-2xl font-bold leading-none text-accent/80">{index + 1}</span>
        )}
        <div className="min-w-0">
          <h3 className="font-serif text-[15px] font-semibold leading-snug">
            <span className="headline-link">{article.title}</span>
          </h3>
          <Meta article={article} className="mt-1" />
        </div>
      </Link>
    </article>
  );
}

export function SectionHeading({ title, href: link, description }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-t-2 border-ink pt-3">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-[1.75rem]">
          {link ? (
            <Link href={link} className="hover:text-accent">
              {title}
            </Link>
          ) : (
            title
          )}
        </h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {link && (
        <Link href={link} className="shrink-0 text-xs font-semibold uppercase tracking-widest text-accent hover:underline">
          More →
        </Link>
      )}
    </div>
  );
}
