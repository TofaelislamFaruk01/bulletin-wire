"use client";

import { useLocalInfo } from "@/lib/use-local";
import { fmt, formatNumber } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import WeatherIcon from "./WeatherIcon";

/** "☀ 26°C Sylhet" in the header's top strip, for wherever the visitor is. */
export default function WeatherChip() {
  const { status, data } = useLocalInfo();
  const { lang, t } = useLocale();

  if (status === "loading") {
    return <span className="inline-block h-4 w-24 animate-pulse rounded bg-rule" aria-label={t.local.loadingWeather} />;
  }
  const weather = data?.weather;
  if (!weather) return null;
  const city = data.location.city;

  return (
    <span
      className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap"
      title={fmt(t.local.weatherTitle, {
        label: t.local.conditions[weather.condition],
        n: formatNumber(weather.feelsLike, lang),
      })}
    >
      <WeatherIcon name={weather.icon} className="size-4 shrink-0 text-accent" />
      <span className="font-semibold text-ink">{formatNumber(weather.temp, lang)}°{lang === "bn" ? "সে." : "C"}</span>
      {/* No room for the city beside the buttons on the narrowest phones. */}
      {city && <span className="hidden truncate min-[360px]:inline">{t.local.cities[city] ?? city}</span>}
    </span>
  );
}
