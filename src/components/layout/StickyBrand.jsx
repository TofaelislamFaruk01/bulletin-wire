"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/Link";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * A small red "B" at the start of the sticky section bar. It slides in once the big masthead
 * (#masthead) has scrolled out of view, so the name stays in sight, and links to the front page.
 */
export default function StickyBrand() {
  const { t } = useLocale();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const masthead = document.getElementById("masthead");
    if (!masthead) return;
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting));
    observer.observe(masthead);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`shrink-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-out motion-reduce:transition-none ${
        shown ? "max-w-12 opacity-100" : "max-w-0 opacity-0"
      }`}
    >
      <Link
        href="/"
        aria-label={t.site.name}
        title={t.site.name}
        tabIndex={shown ? undefined : -1}
        aria-hidden={!shown || undefined}
        className="mx-1 flex size-8 items-center justify-center rounded-lg bg-accent pt-1 font-masthead text-2xl leading-none text-white"
      >
        B
      </Link>
    </div>
  );
}
