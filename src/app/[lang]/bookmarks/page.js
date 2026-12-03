import { Suspense } from "react";
import Link from "@/components/i18n/Link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { userFromSession } from "@/lib/auth-server";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import EmptyState from "@/components/news/EmptyState";
import RemoveBookmark from "./RemoveBookmark";
import { alternates, dictionaryFor, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: dictionaryFor(lang).bookmarks.title,
    alternates: alternates(lang, "/bookmarks"),
    robots: { index: false },
  };
}

async function SavedStories({ t }) {
  if (!isAdminConfigured) {
    return <EmptyState title={t.bookmarks.setupTitle} message={t.bookmarks.setupMessage} action={null} />;
  }

  // Server-side check of the httpOnly session cookie (a Firebase-signed JWT).
  const user = await userFromSession();
  const here = localePath(t.lang, "/bookmarks");
  if (!user) redirect(`${localePath(t.lang, "/login")}?next=${encodeURIComponent(here)}`);

  const snap = await adminDb()
    .collection("users")
    .doc(user.uid)
    .collection("bookmarks")
    .orderBy("savedAt", "desc")
    .limit(100)
    .get();
  const saved = snap.docs.map((d) => ({ id: d.id, ...d.data(), savedAt: undefined }));

  if (!saved.length) {
    return (
      <EmptyState
        title={t.bookmarks.emptyTitle}
        message={t.bookmarks.emptyMessage}
        action={{ href: "/", label: t.bookmarks.browse }}
      />
    );
  }

  return (
    <ul className="divide-y divide-rule">
      {saved.map((s) => (
        <li key={s.id} className="flex gap-4 py-5">
          <NewsImage src={s.image} alt="" className="aspect-[4/3] w-24 shrink-0 sm:w-36" />
          <div className="min-w-0 flex-1">
            <Link href={`/news/${s.slug}`} className="group">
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
              <RemoveBookmark id={s.id} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function BookmarksPage({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <header className="mb-8 border-b border-rule pb-6">
        <h1 className="font-serif text-4xl font-bold tracking-tight">{t.bookmarks.title}</h1>
        <p className="mt-2 text-muted">{t.bookmarks.subtitle}</p>
      </header>
      <Suspense
        fallback={
          <div className="space-y-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded bg-rule" />
            ))}
          </div>
        }
      >
        <SavedStories t={t} />
      </Suspense>
    </div>
  );
}
