"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

/** The story's section above its headline ("SPORTS", "খেলা"), in the reader's language. */
export default function Kicker({ article, className = "" }) {
  const { lang, t } = useLocale();
  const category = t.categories[article.category];
  if (!category || article.category === "top") return null;
  return (
    <span lang={lang} className={`text-[11px] font-bold uppercase tracking-widest text-accent ${className}`}>
      {category.name}
    </span>
  );
}
