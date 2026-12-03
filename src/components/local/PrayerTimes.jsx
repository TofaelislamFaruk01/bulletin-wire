"use client";

import { useNow } from "@/lib/use-now";
import { formatClock } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Minutes since midnight, on the clock of the place the prayer times are for.
function minutesIn(timeZone, now) {
  try {
    const hhmm = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(now);
    return toMinutes(hhmm);
  } catch {
    return toMinutes(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now));
  }
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/**
 * Today's prayer times in two columns of rows; the next one turns red once the
 * browser knows the time. Bangla times leave out "সকাল/বিকেল": the prayer name says it.
 */
export default function PrayerTimes({ times, timeZone = "Asia/Dhaka" }) {
  const now = useNow();
  const { lang, t } = useLocale();
  let next = null;
  if (now) {
    const current = minutesIn(timeZone, now);
    // Sunrise is shown for reference but is not a prayer.
    next = times.find((p) => p.name !== "Sunrise" && toMinutes(p.time) > current)?.name ?? "Fajr";
  }

  return (
    <ul className="grid border-t border-rule text-sm sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-3 sm:gap-x-6">
      {times.map((p) => {
        const active = p.name === next;
        return (
          <li key={p.name} className={`flex items-baseline justify-between gap-3 border-b border-rule py-2 ${active ? "text-accent" : ""}`}>
            <span className={`flex items-center gap-2 ${active ? "font-semibold" : "text-muted"}`}>
              {t.local.prayers[p.name] ?? p.name}
              {active && (
                <>
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  <span className="sr-only">{t.local.next}</span>
                </>
              )}
            </span>
            <span className="font-semibold tabular-nums">{formatClock(p.time, lang, { dayPart: false })}</span>
          </li>
        );
      })}
    </ul>
  );
}
