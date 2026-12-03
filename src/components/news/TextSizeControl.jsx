"use client";

import { useEffect } from "react";
import { useStored } from "@/lib/use-stored";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Text sizes for story text. Saved in the browser; the theme script applies it before first paint.
const SIZES = ["0.9", "1", "1.15", "1.3"];
export const TEXT_SIZE_KEY = "bw-text-size";

export default function TextSizeControl() {
  const { t } = useLocale();
  const labels = { smaller: t.article.smaller, larger: t.article.larger };
  const [stored, setStored] = useStored(TEXT_SIZE_KEY);
  const index = Math.max(0, SIZES.indexOf(stored ?? "1"));

  useEffect(() => {
    if (stored) document.documentElement.style.setProperty("--article-scale", stored);
  }, [stored]);

  const btn =
    "inline-flex h-9 w-9 items-center justify-center font-serif font-bold text-muted transition hover:text-ink disabled:opacity-30";

  return (
    <div className="inline-flex items-center rounded-full border border-rule" role="group" aria-label={t.article.textSize}>
      <button
        type="button"
        className={`${btn} text-sm`}
        onClick={() => setStored(SIZES[index - 1])}
        disabled={index === 0}
        aria-label={labels.smaller}
        title={labels.smaller}
      >
        A<span className="text-[10px]">−</span>
      </button>
      <span className="h-5 w-px bg-rule" />
      <button
        type="button"
        className={`${btn} text-lg`}
        onClick={() => setStored(SIZES[index + 1])}
        disabled={index === SIZES.length - 1}
        aria-label={labels.larger}
        title={labels.larger}
      >
        A<span className="text-xs">+</span>
      </button>
    </div>
  );
}
