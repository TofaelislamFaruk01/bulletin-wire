"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { OtherEditionLink } from "@/components/i18n/Link";

/** EN | বাংলা. With a `pathname`, each link goes to the same page in that language. */
export function LanguageToggleLinks({ pathname = null }) {
  const { lang, t } = useLocale();
  const item = "rounded-full px-2 py-1 transition min-[360px]:px-2.5";
  const on = "bg-ink text-paper";
  const off = "text-muted hover:text-ink";
  const to = (target) => (pathname ? switchLocalePath(pathname, target) : target === "bn" ? "/bn" : "/");
  // The other edition is a full page load (see OtherEditionLink).
  const En = lang === "en" ? NextLink : OtherEditionLink;
  const Bn = lang === "bn" ? NextLink : OtherEditionLink;

  return (
    <nav aria-label={t.nav.edition} className="flex items-center rounded-full border border-rule p-0.5 text-xs font-semibold">
      <En href={to("en")} lang="en" hrefLang="en" className={`${item} ${lang === "en" ? on : off}`} aria-current={lang === "en" ? "page" : undefined}>
        EN
      </En>
      <Bn href={to("bn")} lang="bn" hrefLang="bn" className={`${item} font-bn-system ${lang === "bn" ? on : off}`} aria-current={lang === "bn" ? "page" : undefined}>
        বাংলা
      </Bn>
    </nav>
  );
}

/** English / Bangla switch that keeps the reader on the same page. */
export default function LanguageToggle() {
  return <LanguageToggleLinks pathname={usePathname()} />;
}
