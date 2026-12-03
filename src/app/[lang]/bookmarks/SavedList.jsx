"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import TimeAgo from "@/components/TimeAgo";
import { ListSkeleton, Notice, StoryRow } from "@/components/news/StoryList";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { localePath } from "@/lib/i18n";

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

  if (loading || bookmarksStatus === "loading") return <ListSkeleton />;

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
        <StoryRow
          key={s.id}
          story={s}
          meta={s.publishedAt && <TimeAgo iso={s.publishedAt} />}
          actions={
            <>
              {s.link && (
                <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                  {t.bookmarks.original} <ArrowUpRight className="size-3" />
                </a>
              )}
              <RemoveButton id={s.id} />
            </>
          }
        />
      ))}
    </ul>
  );
}
