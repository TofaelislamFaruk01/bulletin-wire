"use client";

import { Moon, Sun } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

// The inline script in the root layout applies the saved theme before first paint;
// this button only flips it. Both icons render, and CSS shows the right one,
// so the server and browser HTML always match.
export default function ThemeToggle() {
  const { t } = useLocale();
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-rule/60 hover:text-ink min-[360px]:size-9"
      aria-label={t.nav.toggleTheme}
      title={t.nav.toggleTheme}
    >
      <Moon className="size-[18px] dark:hidden" />
      <Sun className="hidden size-[18px] dark:block" />
    </button>
  );
}
