"use client";

import { Newspaper } from "lucide-react";
import Link from "@/components/i18n/Link";
import NewsImage from "@/components/NewsImage";

// Building blocks of the personal lists (Saved stories, Recently read).

/** A centred message with an optional button, for empty or signed-out lists. */
export function Notice({ title, message, action }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <Newspaper className="size-10 text-faint" strokeWidth={1.5} />
      <h2 className="mt-4 font-serif text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{message}</p>
      {action && (
        <Link href={action.href} className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded bg-rule" />
      ))}
    </div>
  );
}

/** One story: picture, headline (in the story's own language), a meta line and actions. */
export function StoryRow({ story, meta, actions }) {
  return (
    <li className="flex gap-4 py-5">
      <NewsImage src={story.image} alt="" className="aspect-[4/3] w-24 shrink-0 sm:w-36" />
      <div className="min-w-0 flex-1">
        <Link href={`/news/${story.slug}`} locale={story.lang} className="group">
          <h2 lang={story.lang ?? undefined} className="font-serif text-lg font-bold leading-snug">
            <span className="headline-link">{story.title}</span>
          </h2>
        </Link>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-faint">
          <span className="font-medium text-muted">{story.source}</span>
          {meta && (
            <>
              <span aria-hidden="true">·</span>
              {meta}
            </>
          )}
        </p>
        {actions && <div className="mt-3 flex items-center gap-4 text-xs font-semibold">{actions}</div>}
      </div>
    </li>
  );
}
