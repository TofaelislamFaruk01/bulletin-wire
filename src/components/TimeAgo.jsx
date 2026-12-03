"use client";

import { useNow } from "@/lib/use-now";
import { formatDate, timeAgo } from "@/lib/utils";

/** "12 min ago" in the browser; the exact date on the server and as a tooltip. */
export default function TimeAgo({ iso, className }) {
  const now = useNow();
  if (!iso) return null;
  return (
    <time dateTime={iso} title={formatDate(iso)} className={className}>
      {now ? timeAgo(iso, now) : formatDate(iso)}
    </time>
  );
}
