import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { userFromSession } from "@/lib/auth-server";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import NewsImage from "@/components/NewsImage";
import TimeAgo from "@/components/TimeAgo";
import EmptyState from "@/components/news/EmptyState";
import RemoveBookmark from "./RemoveBookmark";

export const metadata = {
  title: "Saved stories",
  robots: { index: false },
};

async function SavedStories() {
  if (!isAdminConfigured) {
    return (
      <EmptyState
        title="Saved stories need one more setup step"
        message="Add the Firebase service account (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) to .env.local and enable Firestore. See the README."
        action={null}
      />
    );
  }

  // Server-side check of the httpOnly session cookie (a Firebase-signed JWT).
  const user = await userFromSession();
  if (!user) redirect("/login?next=/bookmarks");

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
        title="No saved stories yet"
        message="Tap “Save” on any story to keep it here and read it later."
        action={{ href: "/", label: "Browse the news" }}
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
              <h2 className="font-serif text-lg font-bold leading-snug">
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
                  Original story <ArrowUpRight className="size-3" />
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

export default function BookmarksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <header className="mb-8 border-b border-rule pb-6">
        <h1 className="font-serif text-4xl font-bold tracking-tight">Saved stories</h1>
        <p className="mt-2 text-muted">Stories you saved to read later.</p>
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
        <SavedStories />
      </Suspense>
    </div>
  );
}
