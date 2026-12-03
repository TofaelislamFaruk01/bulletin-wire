"use client";

import { useNow } from "@/lib/use-now";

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

const to12h = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/** Today's prayer times; the next one is highlighted once the browser knows the time. */
export default function PrayerTimes({ times, timeZone = "Asia/Dhaka" }) {
  const now = useNow();
  let next = null;
  if (now) {
    const current = minutesIn(timeZone, now);
    // Sunrise is shown for reference but is not a prayer.
    next = times.find((t) => t.name !== "Sunrise" && toMinutes(t.time) > current)?.name ?? "Fajr";
  }

  return (
    <ul className="grid grid-cols-3 gap-2">
      {times.map((t) => {
        const active = t.name === next;
        return (
          <li
            key={t.name}
            className={`rounded-lg border px-2 py-2 text-center transition ${
              active ? "border-accent bg-accent-soft" : "border-rule"
            }`}
          >
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${active ? "text-accent" : "text-faint"}`}>
              {t.name}
              {active && <span className="sr-only"> (next)</span>}
            </p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">{to12h(t.time)}</p>
          </li>
        );
      })}
    </ul>
  );
}
