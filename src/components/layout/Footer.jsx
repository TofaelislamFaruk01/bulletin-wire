import Link from "next/link";
import { cacheLife } from "next/cache";
import { CATEGORIES } from "@/lib/categories";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-rule bg-[#16140f] text-[#faf8f4] [--paper:#faf8f4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-masthead text-4xl">
              The Bulletin Wire
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/65">
              The latest news from Bangladesh and around the world, gathered from trusted publishers and updated
              throughout the day.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-paper/50">Sections</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="text-paper/80 hover:text-paper">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-paper/50">The Bulletin Wire</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-paper/80 hover:text-paper">
                  About us
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-paper/80 hover:text-paper">
                  Search
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="text-paper/80 hover:text-paper">
                  Saved stories
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-paper/15 pt-6 text-xs text-paper/50 sm:flex-row sm:justify-between">
          <p>© <CurrentYear /> The Bulletin Wire. Made by Tofael Islam Faruk.</p>
          <p>Headlines and summaries link to their original publishers. All rights belong to them.</p>
        </div>
      </div>
    </footer>
  );
}
