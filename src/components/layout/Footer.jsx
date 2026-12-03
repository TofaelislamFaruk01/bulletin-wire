import Link from "@/components/i18n/Link";
import { cacheLife } from "next/cache";
import { CATEGORIES } from "@/lib/categories";
import { fmt, formatNumber } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n/server";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer() {
  const t = await getDictionary();
  const year = formatNumber(await currentYear(), t.lang, { useGrouping: false });
  const link = "text-paper/80 hover:text-paper";

  return (
    <footer className="mt-20 border-t border-rule bg-[#16140f] text-[#faf8f4] [--paper:#faf8f4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-masthead text-4xl">
              {t.site.name}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/65">{t.footer.about}</p>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-paper/50">{t.footer.sections}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className={link}>
                    {t.categories[c.slug].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-paper/50">{t.site.name}</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className={link}>
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/search" className={link}>
                  {t.nav.search}
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className={link}>
                  {t.nav.saved}
                </Link>
              </li>
              <li>
                <Link href="/history" className={link}>
                  {t.nav.history}
                </Link>
              </li>
              <li>
                <Link href="/" locale={t.lang === "bn" ? "en" : "bn"} lang={t.lang === "bn" ? "en" : "bn"} className={`${link} font-bn-system`}>
                  {t.nav.otherEdition}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-paper/15 pt-6 text-xs text-paper/50 sm:flex-row sm:justify-between">
          <p>{fmt(t.footer.copyright, { year })}</p>
          <p>{t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
