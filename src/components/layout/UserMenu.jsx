"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/i18n/Link";
import { useRouter } from "next/navigation";
import { Bookmark, LogOut, History } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";

function Avatar({ user, size = "size-8" }) {
  const initial = (user.displayName || user.email || "?").trim()[0]?.toUpperCase();
  if (user.photoURL) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className={`${size} rounded-full object-cover`} />
    );
  }
  // A Latin initial gets the Latin face on both sites; otherwise the Bangla site would draw it
  // with the Bangla font's Latin letters and it would look different from the English site.
  const latin = /^[A-Za-z0-9]$/.test(initial);
  return (
    <span
      lang={latin ? "en" : undefined}
      className={`${size} inline-flex items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink`}
    >
      {initial}
    </span>
  );
}

export default function UserMenu() {
  const { user, loading, logOut } = useAuth();
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (loading) return <span className="size-8 shrink-0 animate-pulse rounded-full bg-rule" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href="/login"
        className="shrink-0 whitespace-nowrap rounded-full bg-ink px-2.5 py-1.5 text-xs font-semibold text-paper transition hover:opacity-85 min-[360px]:px-3 sm:px-4"
      >
        {t.auth.signIn}
      </Link>
    );
  }

  const handleLogout = async () => {
    setOpen(false);
    await logOut();
    router.refresh();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full p-0.5 ring-accent/40 transition hover:ring-2"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.auth.accountMenu}
      >
        <Avatar user={user} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-rule bg-surface shadow-xl"
        >
          <div className="flex items-center gap-3 border-b border-rule p-4">
            <Avatar user={user} size="size-10" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.displayName || t.auth.reader}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <Link
            href="/bookmarks"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-paper"
          >
            <Bookmark className="size-4" /> {t.nav.saved}
          </Link>
          <Link
            href="/history"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-paper"
          >
            <History className="size-4" /> {t.nav.history}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-accent hover:bg-paper"
          >
            <LogOut className="size-4" /> {t.auth.signOut}
          </button>
        </div>
      )}
    </div>
  );
}
