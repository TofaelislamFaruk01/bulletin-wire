"use client";

import { useLocalInfo } from "@/lib/use-local";
import WeatherIcon from "./WeatherIcon";

/** "☀ 26°C Sylhet" in the header's top strip, for wherever the visitor is. */
export default function WeatherChip() {
  const { status, data } = useLocalInfo();

  if (status === "loading") {
    return <span className="inline-block h-4 w-24 animate-pulse rounded bg-rule" aria-label="Loading weather" />;
  }
  const weather = data?.weather;
  if (!weather) return null;

  return (
    <span className="inline-flex items-center gap-1.5" title={`${weather.label}, feels like ${weather.feelsLike}°C`}>
      <WeatherIcon name={weather.icon} className="size-4 text-accent" />
      <span className="font-semibold text-ink">{weather.temp}°C</span>
      {data.location.city && <span>{data.location.city}</span>}
    </span>
  );
}
