"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function BookmarkButton({ article }) {
  const { user, bookmarkIds, bookmarksEnabled, toggleBookmark } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  const saved = bookmarkIds.has(article.id);

  const onClick = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await toggleBookmark(article);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const disabled = busy || (user && !bookmarksEnabled);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={saved}
        title={user && !bookmarksEnabled ? "Saving stories needs server setup (see README)" : undefined}
        className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition disabled:opacity-50 ${
          saved ? "border-accent bg-accent-soft text-accent" : "border-rule text-muted hover:border-ink hover:text-ink"
        }`}
      >
        {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
        {saved ? "Saved" : "Save"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-accent">
          {error}
        </span>
      )}
    </div>
  );
}
