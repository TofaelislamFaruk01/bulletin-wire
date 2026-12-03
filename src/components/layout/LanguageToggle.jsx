"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function LanguageToggleLinks({ bangla = false }) {
  const item = "rounded-full px-2.5 py-1 transition";
  const on = "bg-ink text-paper";
  const off = "text-muted hover:text-ink";
  return (
    <nav aria-label="Edition" className="flex items-center rounded-full border border-rule p-0.5 text-xs font-semibold">
      <Link href="/" className={`${item} ${bangla ? off : on}`} aria-current={bangla ? undefined : "page"}>
        EN
      </Link>
      <Link href="/bangla" lang="bn" className={`${item} ${bangla ? on : off}`} aria-current={bangla ? "page" : undefined}>
        বাংলা
      </Link>
    </nav>
  );
}

/** English / Bangla edition switch. */
export default function LanguageToggle() {
  return <LanguageToggleLinks bangla={usePathname()?.startsWith("/bangla")} />;
}
