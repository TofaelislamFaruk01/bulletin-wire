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

/** Today's prayer times; the next one is highlighted once the browser knows the time. */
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
    <ul className="grid grid-cols-3 gap-2">
      {times.map((p) => {
        const active = p.name === next;
        return (
          <li
            key={p.name}
            className={`rounded-lg border px-2 py-2 text-center transition ${
              active ? "border-accent bg-accent-soft" : "border-rule"
            }`}
          >
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${active ? "text-accent" : "text-faint"}`}>
              {t.local.prayers[p.name] ?? p.name}
              {active && <span className="sr-only"> {t.local.next}</span>}
            </p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatClock(p.time, lang)}</p>
          </li>
        );
      })}
    </ul>
  );
}
