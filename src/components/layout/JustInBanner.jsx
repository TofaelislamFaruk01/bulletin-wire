"use client";

import Link from "@/components/i18n/Link";
import { ArrowRight, X, Zap } from "lucide-react";
import { useNow } from "@/lib/use-now";
import { useStored } from "@/lib/use-stored";
import { useLocale } from "@/components/i18n/LocaleProvider";

const FRESH_MINUTES = 30;

/**
 * A full-width alert for a story published in the last 30 minutes.
 * Age is checked in the browser, so a cached page never shows a stale alert.
 * Closing it hides that story for the rest of the visit.
 */
export default function JustInBanner({ story }) {
  const { lang, t } = useLocale();
  const now = useNow();
  const [dismissed, setDismissed] = useStored("bw-justin-dismissed", "session");

  if (!story?.publishedAt || !now || dismissed === story.id) return null;
  const ageMinutes = (now - new Date(story.publishedAt).getTime()) / 60000;
  if (ageMinutes < 0 || ageMinutes > FRESH_MINUTES) return null;

  return (
    <div className="bg-accent text-accent-ink" role="region" aria-label={t.news.justIn}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
        <span className="flex shrink-0 items-center gap-1.5 rounded bg-accent-ink/15 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest">
          <Zap className="size-3.5 fill-current" aria-hidden="true" /> {t.news.justIn}
        </span>
        <Link
          href={`/news/${story.slug}`}
          lang={story.lang !== lang ? story.lang : undefined}
          className="group flex min-w-0 flex-1 items-center gap-2 font-serif text-[15px] font-semibold"
        >
          <span className="truncate group-hover:underline">{story.title}</span>
          <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(story.id)}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full hover:bg-accent-ink/15"
          aria-label={t.news.dismiss}
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
