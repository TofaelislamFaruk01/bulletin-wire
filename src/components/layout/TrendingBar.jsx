import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { getTrendingTopics } from "@/lib/news";

/** Names and places in many of today's headlines, each a one-click search. */
export default async function TrendingBar() {
  const topics = await getTrendingTopics(10);
  if (topics.length < 3) return null;

  return (
    <div className="border-b border-rule">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6">
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
          <TrendingUp className="size-3.5" aria-hidden="true" /> Trending
        </span>
        <ul className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto" aria-label="Trending topics">
          {topics.map((topic) => (
            <li key={topic} className="shrink-0">
              <Link
                href={`/search?q=${encodeURIComponent(topic)}`}
                className="block rounded-full border border-rule px-3 py-1 text-xs font-medium text-muted transition hover:border-ink hover:text-ink"
              >
                {topic}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
