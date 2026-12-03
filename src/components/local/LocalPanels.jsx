"use client";

import { Droplets, MapPin } from "lucide-react";
import { useLocalInfo } from "@/lib/use-local";
import WeatherIcon from "./WeatherIcon";
import PrayerTimes from "./PrayerTimes";
import { fmt, formatNumber } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const card = "rounded-2xl border border-rule bg-surface p-5";
const title = "mb-4 text-xs font-bold uppercase tracking-widest text-faint";
const pulse = "animate-pulse rounded bg-rule";

function WeatherSkeleton() {
  return (
    <div className={card} aria-hidden="true">
      <div className={`${pulse} mb-5 h-3 w-20`} />
      <div className="flex items-center gap-4">
        <div className={`${pulse} size-14 rounded-full`} />
        <div className="space-y-2">
          <div className={`${pulse} h-10 w-20`} />
          <div className={`${pulse} h-3 w-16`} />
        </div>
      </div>
      <div className={`${pulse} mt-6 h-10 w-full`} />
    </div>
  );
}

function PrayerSkeleton() {
  return (
    <div className={card} aria-hidden="true">
      <div className={`${pulse} mb-5 h-3 w-28`} />
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`${pulse} h-14 rounded-lg`} />
        ))}
      </div>
    </div>
  );
}

/**
 * "<City> today": weather and prayer times for the visitor's location, which loads after
 * the page (so the page itself stays cached and fast). `children` is the taka-rates card.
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
      <h2 className="mb-5 flex flex-wrap items-baseline gap-x-3 border-t-2 border-ink pt-3 font-serif text-2xl font-bold tracking-tight">
        {loading ? <span className={`${pulse} inline-block h-7 w-40`} /> : city ? fmt(t.local.cityToday, { city }) : t.local.today}
        {data?.location?.detected && (
          <span className="inline-flex items-center gap-1 font-sans text-xs font-normal text-faint">
            <MapPin className="size-3" aria-hidden="true" /> {t.local.approximate}
          </span>
        )}
      </h2>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr]">
        {loading ? (
          <WeatherSkeleton />
        ) : (
          weather && (
            <div className={card}>
              <h3 className={title}>{t.local.weather}</h3>
              <div className="flex items-center gap-4">
                <WeatherIcon name={weather.icon} className="size-14 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="font-serif text-5xl font-bold leading-none tabular-nums">{n(weather.temp)}°</p>
                  <p className="mt-1 text-sm text-muted">{t.local.conditions[weather.condition]}</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-rule pt-4 text-center text-xs">
                <div>
                  <dt className="text-faint">{t.local.highLow}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">
                    {n(weather.high)}° / {n(weather.low)}°
                  </dd>
                </div>
                <div>
                  <dt className="text-faint">{t.local.feelsLike}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{n(weather.feelsLike)}°</dd>
                </div>
                <div>
                  <dt className="text-faint">{t.local.humidity}</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold tabular-nums">
                    <Droplets className="size-3" aria-hidden="true" />
                    {n(weather.humidity)}%
                  </dd>
                </div>
              </dl>
            </div>
          )
        )}

        {loading ? (
          <PrayerSkeleton />
        ) : (
          prayer && (
            <div className={card}>
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h3 className={`${title} mb-0`}>{t.local.prayerTimes}</h3>
                {prayer.hijri && (
                  <p className="text-xs text-faint">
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
