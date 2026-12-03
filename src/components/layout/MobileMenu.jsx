"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Form from "next/form";
import { Menu, Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

export default function MobileMenu() {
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
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />
          <nav className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-paper p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-masthead text-2xl">The Bulletin Wire</span>
              <button
                type="button"
                onClick={close}
                className="inline-flex size-10 items-center justify-center rounded-full hover:bg-rule/60"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            <Form action="/search" onSubmit={close} className="relative mb-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                name="q"
                type="search"
                placeholder="Search news"
                className="w-full rounded-full border border-rule bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-ink"
              />
            </Form>

            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-faint">Sections</p>
            <ul className="divide-y divide-rule border-y border-rule">
              {[{ slug: "", name: "Home" }, ...CATEGORIES].map((c) => (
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
              <Link href="/bangla" onClick={close} lang="bn" className="font-semibold text-ink">
                বাংলা সংস্করণ
              </Link>
              <Link href="/bookmarks" onClick={close}>
                Saved stories
              </Link>
              <Link href="/about" onClick={close}>
                About us
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
