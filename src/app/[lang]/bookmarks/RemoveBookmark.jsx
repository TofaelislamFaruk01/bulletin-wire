"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function RemoveBookmark({ id }) {
  const { user, removeBookmark } = useAuth();
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const remove = async () => {
    setBusy(true);
    try {
      await removeBookmark(id);
      router.refresh();
    } catch {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={remove} disabled={busy || !user} className="text-muted hover:text-ink disabled:opacity-50">
      {busy ? t.bookmarks.removing : t.bookmarks.remove}
    </button>
  );
}
