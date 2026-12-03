"use client";

import { useNow } from "@/lib/use-now";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { banglaDate } from "@/lib/bangla-calendar";
import { fmt, formatNumber } from "@/lib/i18n";

const OPTIONS = { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" };
const formats = {
  en: new Intl.DateTimeFormat("en-GB", OPTIONS),
  bn: new Intl.DateTimeFormat("bn-BD", OPTIONS),
};

/** "Thursday, 3 December 2026 · 18 Agrahayan 1433": today in Dhaka, with the Bangla calendar date. */
export default function DateLine() {
  const now = useNow();
  const { lang, t } = useLocale();
  // Reserve the space on the server, so nothing shifts when the date appears.
  const width = lang === "bn" ? "min-w-[22rem]" : "min-w-[19.5rem]";
  if (!now) return <span className={`inline-block ${width}`}> </span>;

  const b = banglaDate(now);
  const bangla = fmt(t.calendar.banglaDate, {
    day: formatNumber(b.day, lang),
    month: t.calendar.banglaMonths[b.month],
    year: formatNumber(b.year, lang, { useGrouping: false }),
  });
  return (
    <span className={`inline-block ${width}`}>
      {formats[lang].format(now)}
      <span aria-hidden="true" className="mx-1.5 text-faint">
        ·
      </span>
      <span title={t.calendar.banglaLabel}>{bangla}</span>
    </span>
  );
}
