"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/i18n/Link";
import Form from "next/form";
import { Menu, Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function MobileMenu() {
  const { lang, t } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-10 items-center justify-center rounded-full hover:bg-rule/60 lg:hidden"
        aria-label={t.nav.openMenu}
      >
        <Menu className="size-5" />
      </button>

      {/*
        Rendered into <body>: the sticky nav uses backdrop-blur, which would trap a
        position:fixed child inside the nav bar instead of covering the screen.
      */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />
            <nav className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-paper p-5 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-masthead text-2xl">{t.site.name}</span>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex size-10 items-center justify-center rounded-full hover:bg-rule/60"
                  aria-label={t.nav.closeMenu}
                >
                  <X className="size-5" />
                </button>
              </div>

              <Form action={localePath(lang, "/search")} onSubmit={close} className="relative mb-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
                <input
                  name="q"
                  type="search"
                  placeholder={t.nav.searchPlaceholder}
                  aria-label={t.nav.searchPlaceholder}
                  className="w-full rounded-full border border-rule bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-ink"
                />
              </Form>

              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-faint">{t.nav.sections}</p>
              <ul className="divide-y divide-rule border-y border-rule">
                {[{ slug: "", name: t.nav.home }, ...CATEGORIES.map((c) => ({ slug: c.slug, name: t.categories[c.slug].name }))].map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={c.slug ? `/category/${c.slug}` : "/"}
                      onClick={close}
                      className="block py-3 font-serif text-lg font-semibold"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col gap-2 text-sm text-muted">
                <Link
                  href="/"
                  locale={lang === "bn" ? "en" : "bn"}
                  onClick={close}
                  lang={lang === "bn" ? "en" : "bn"}
                  className="font-bn-system font-semibold text-ink"
                >
                  {t.nav.otherEdition}
                </Link>
                <Link href="/bookmarks" onClick={close}>
                  {t.nav.saved}
                </Link>
                <Link href="/history" onClick={close}>
                  {t.nav.history}
                </Link>
                <Link href="/about" onClick={close}>
                  {t.nav.about}
                </Link>
              </div>
            </nav>
          </div>,
          document.body
        )}
    </>
  );
}
