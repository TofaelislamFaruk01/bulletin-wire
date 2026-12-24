import { Suspense } from "react";
import Link from "@/components/i18n/Link";
import { getDictionary } from "@/lib/i18n/server";
import { Search } from "lucide-react";
import DateLine from "./DateLine";
import MobileMenu from "./MobileMenu";
import StickyBrand from "./StickyBrand";
import NavLinks, { NavLinkList } from "./NavLinks";
import UserMenu from "./UserMenu";
import ThemeToggle from "@/components/ThemeToggle";
import WeatherChip from "@/components/local/WeatherChip";
import LanguageToggle, { LanguageToggleLinks } from "./LanguageToggle";

export default async function Header() {
  const t = await getDictionary();
  return (
    <>
      {/* Top strip */}
      <div className="border-b border-rule">
        <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-2 px-4 text-xs text-muted sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden shrink-0 md:inline">
              <DateLine />
            </span>
            <span className="hidden h-3 w-px bg-rule md:inline-block" />
            <WeatherChip />
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Suspense fallback={<LanguageToggleLinks />}>
              <LanguageToggle />
            </Suspense>
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div id="masthead" className="mx-auto max-w-7xl px-4 py-5 text-center sm:px-6 sm:py-7">
        <Link href="/" className="inline-block">
          <span className="font-masthead text-[2.6rem] leading-none sm:text-6xl lg:text-7xl">{t.site.name}</span>
        </Link>
        <p className="mt-2 font-serif text-sm italic text-muted sm:text-base">{t.site.tagline}</p>
      </div>

      {/* Sticky section nav */}
      <header className="sticky top-0 z-40 border-y-2 border-ink bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/80">
        <nav className="mx-auto flex max-w-7xl items-center gap-2 px-2 sm:px-4" aria-label={t.nav.sections}>
          <MobileMenu />
          <StickyBrand />
          <div className="min-w-0 flex-1">
            <Suspense fallback={<NavLinkList />}>
              <NavLinks />
            </Suspense>
          </div>
          <Link
            href="/search"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-rule/60"
            aria-label={t.nav.search}
          >
            <Search className="size-[18px]" />
          </Link>
        </nav>
      </header>
    </>
  );
}
