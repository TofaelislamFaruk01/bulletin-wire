"use client";

import { useNow } from "@/lib/use-now";
import { formatDate, timeAgo } from "@/lib/utils";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** "12 min ago" in the browser; the exact date on the server and as a tooltip. In the reader's language. */
export default function TimeAgo({ iso, className }) {
  const now = useNow();
  const { lang } = useLocale();
  if (!iso) return null;
  return (
    <time dateTime={iso} lang={lang} title={formatDate(iso, lang)} className={className}>
      {now ? timeAgo(iso, now, lang) : formatDate(iso, lang)}
    </time>
  );
}
