"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** EN | বাংলা. With a `pathname`, each link goes to the same page in that language. */
export function LanguageToggleLinks({ pathname = null }) {
  const { lang, t } = useLocale();
  const item = "rounded-full px-2.5 py-1 transition";
  const on = "bg-ink text-paper";
  const off = "text-muted hover:text-ink";
  const to = (target) => (pathname ? switchLocalePath(pathname, target) : target === "bn" ? "/bn" : "/");
  // The two editions have separate root layouts, so switching is a full page load anyway, and
  // prefetching the other edition fails and gets retried over and over.
  const prefetch = (target) => (target === lang ? undefined : false);

  return (
    <nav aria-label={t.nav.edition} className="flex items-center rounded-full border border-rule p-0.5 text-xs font-semibold">
      <NextLink href={to("en")} prefetch={prefetch("en")} lang="en" hrefLang="en" className={`${item} ${lang === "en" ? on : off}`} aria-current={lang === "en" ? "page" : undefined}>
        EN
      </NextLink>
      <NextLink href={to("bn")} prefetch={prefetch("bn")} lang="bn" hrefLang="bn" className={`${item} ${lang === "bn" ? on : off}`} aria-current={lang === "bn" ? "page" : undefined}>
        বাংলা
      </NextLink>
    </nav>
  );
}

/** English / Bangla switch that keeps the reader on the same page. */
export default function LanguageToggle() {
  return <LanguageToggleLinks pathname={usePathname()} />;
}
