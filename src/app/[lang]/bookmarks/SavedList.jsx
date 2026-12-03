"use client";

import { useState } from "react";
import { ArrowUpRight, Newspaper } from "lucide-react";
import Link from "@/components/i18n/Link";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { localePath } from "@/lib/i18n";

function Notice({ title, message, action }) {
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

function RemoveButton({ id }) {
  const { removeBookmark } = useAuth();
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await removeBookmark(id); // the live list drops it; this row then unmounts
    } catch (e) {
      console.error(e);
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={remove} disabled={busy} className="text-muted hover:text-ink disabled:opacity-50">
      {busy ? t.bookmarks.removing : t.bookmarks.remove}
    </button>
  );
}

/** The signed-in reader's saved stories, read live from Firestore in the browser. */
export default function SavedList() {
  const { loading, configured, bookmarks, bookmarksStatus } = useAuth();
  const { lang, t } = useLocale();

  if (!configured || bookmarksStatus === "unavailable") {
    return <Notice title={t.bookmarks.setupTitle} message={t.bookmarks.setupMessage} />;
  }

  if (loading || bookmarksStatus === "loading") {
    return (
      <div className="space-y-4" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded bg-rule" />
        ))}
      </div>
    );
  }

  if (bookmarksStatus === "signed-out") {
    const here = localePath(lang, "/bookmarks");
    return (
      <Notice
        title={t.bookmarks.signInTitle}
        message={t.bookmarks.signInMessage}
        action={{ href: `/login?next=${encodeURIComponent(here)}`, label: t.auth.signIn }}
      />
    );
  }

  if (!bookmarks.length) {
    return <Notice title={t.bookmarks.emptyTitle} message={t.bookmarks.emptyMessage} action={{ href: "/", label: t.bookmarks.browse }} />;
  }

  return (
    <ul className="divide-y divide-rule">
      {bookmarks.map((s) => (
        <li key={s.id} className="flex gap-4 py-5">
          <NewsImage src={s.image} alt="" className="aspect-[4/3] w-24 shrink-0 sm:w-36" />
          <div className="min-w-0 flex-1">
            <Link href={`/news/${s.slug}`} locale={s.lang} className="group">
              <h2 lang={s.lang ?? undefined} className="font-serif text-lg font-bold leading-snug">
                <span className="headline-link">{s.title}</span>
              </h2>
            </Link>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-faint">
              <span className="font-medium text-muted">{s.source}</span>
              {s.publishedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <TimeAgo iso={s.publishedAt} />
                </>
              )}
            </p>
            <div className="mt-3 flex items-center gap-4 text-xs font-semibold">
              {s.link && (
                <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                  {t.bookmarks.original} <ArrowUpRight className="size-3" />
                </a>
              )}
              <RemoveButton id={s.id} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
