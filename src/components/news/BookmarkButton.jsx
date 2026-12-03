"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function BookmarkButton({ article }) {
  const { user, loading, bookmarkIds, bookmarksEnabled, toggleBookmark } = useAuth();
  const { lang, t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  const saved = bookmarkIds.has(article.id);

  const onClick = async () => {
    if (!user) {
      router.push(`${localePath(lang, "/login")}?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await toggleBookmark(article);
    } catch (e) {
      console.error(e);
      setError(t.auth.errors.bookmark);
    } finally {
      setBusy(false);
    }
  };

  // While sign-in is still loading we do not know yet whether to save or ask to sign in.
  const disabled = busy || loading || (user && !bookmarksEnabled);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={saved}
        title={user && !bookmarksEnabled ? t.article.saveNeedsSetup : undefined}
        className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition disabled:opacity-50 ${
          saved ? "border-accent bg-accent-soft text-accent" : "border-rule text-muted hover:border-ink hover:text-ink"
        }`}
      >
        {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
        {saved ? t.article.saved : t.article.save}
      </button>
      {error && (
        <span role="alert" className="text-xs text-accent">
          {error}
        </span>
      )}
    </div>
  );
}
