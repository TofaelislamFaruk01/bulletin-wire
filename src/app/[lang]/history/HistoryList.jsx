"use client";

import TimeAgo from "@/components/TimeAgo";
import { ListSkeleton, Notice, StoryRow } from "@/components/news/StoryList";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { clearHistory, removeFromHistory, useReadingHistory } from "@/lib/use-history";

/** Stories opened in this browser, newest first. */
export default function HistoryList() {
  const history = useReadingHistory();
  const { t } = useLocale();

  if (!history) return <ListSkeleton />;
  if (!history.length) {
    return <Notice title={t.history.emptyTitle} message={t.history.emptyMessage} action={{ href: "/", label: t.bookmarks.browse }} />;
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4 text-xs text-faint">
        <p>{t.history.privacy}</p>
        <button type="button" onClick={clearHistory} className="shrink-0 font-semibold text-muted hover:text-ink">
          {t.history.clear}
        </button>
      </div>
      <ul className="divide-y divide-rule">
        {history.map((s) => (
          <StoryRow
            key={s.id}
            story={s}
            meta={
              <span>
                {t.history.read} <TimeAgo iso={s.readAt} />
              </span>
            }
            actions={
              <button type="button" onClick={() => removeFromHistory(s.id)} className="text-muted hover:text-ink">
                {t.bookmarks.remove}
              </button>
            }
          />
        ))}
      </ul>
    </>
  );
}
