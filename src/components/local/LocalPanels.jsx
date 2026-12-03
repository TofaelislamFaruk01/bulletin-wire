"use client";

import { MapPin } from "lucide-react";
import { useLocalInfo } from "@/lib/use-local";
import WeatherIcon from "./WeatherIcon";
import PrayerTimes from "./PrayerTimes";
import { fmt, formatNumber } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { column, columnTitle, rows } from "./styles";

const pulse = "animate-pulse rounded bg-rule";

function ColumnSkeleton({ className, lines = 6 }) {
  return (
    <div className={`${column} ${className}`} aria-hidden="true">
      <div className={`${pulse} mb-5 h-3 w-24`} />
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={`${pulse} h-5 w-full`} />
        ))}
      </div>
    </div>
  );
}

/**
 * "<City> today": weather and prayer times for the visitor's location, which loads after
 * the page (so the page itself stays cached and fast). `children` is the taka-rates column.
 */
export default function LocalPanels({ children }) {
  const { status, data } = useLocalInfo();
  const { lang, t } = useLocale();
  const n = (value) => formatNumber(value, lang);
  const loading = status === "loading";
  const rawCity = data?.location?.city;
  const city = rawCity ? (t.local.cities[rawCity] ?? rawCity) : null;
  const weather = data?.weather;
  const prayer = data?.prayer;

  return (
    <section aria-label={t.local.today} aria-busy={loading || undefined}>
      <h2 className="mb-6 flex flex-wrap items-baseline gap-x-3 border-t-2 border-ink pt-3 font-serif text-2xl font-bold tracking-tight">
        {loading ? <span className={`${pulse} inline-block h-7 w-40`} /> : city ? fmt(t.local.cityToday, { city }) : t.local.today}
        {data?.location?.detected && (
          <span className="inline-flex items-center gap-1 font-sans text-xs font-normal text-faint">
            <MapPin className="size-3" aria-hidden="true" /> {t.local.approximate}
          </span>
        )}
      </h2>

      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        {loading ? (
          <ColumnSkeleton className="lg:col-span-3" lines={4} />
        ) : (
          weather && (
            <div className={`${column} lg:col-span-3`}>
              <h3 className={columnTitle}>
                <span className="size-2 rounded-full bg-accent" /> {t.local.weather}
              </h3>
              <div className="flex items-center gap-4">
                <WeatherIcon name={weather.icon} className="size-12 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="font-serif text-5xl font-bold leading-none tabular-nums">{n(weather.temp)}°</p>
                  <p className="mt-1 text-sm text-muted">{t.local.conditions[weather.condition]}</p>
                </div>
              </div>
              <dl className={`${rows} mt-5`}>
                {[
                  [t.local.highLow, `${n(weather.high)}° / ${n(weather.low)}°`],
                  [t.local.feelsLike, `${n(weather.feelsLike)}°`],
                  [t.local.humidity, `${n(weather.humidity)}%`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )
        )}

        {loading ? (
          <ColumnSkeleton className="lg:col-span-5" />
        ) : (
          prayer && (
            <div className={`${column} lg:col-span-5`}>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className={columnTitle}>
                  <span className="size-2 rounded-full bg-accent" /> {t.local.prayerTimes}
                </h3>
                {prayer.hijri && (
                  <p className="mb-4 text-xs text-faint">
                    {fmt(t.local.hijri, {
                      day: n(prayer.hijri.day),
                      month: t.local.hijriMonths[prayer.hijri.month - 1],
                      year: formatNumber(prayer.hijri.year, lang, { useGrouping: false }),
                    })}
                  </p>
                )}
              </div>
              <PrayerTimes times={prayer.times} timeZone={prayer.timezone} />
            </div>
          )
        )}

        {children}
      </div>
    </section>
  );
}
