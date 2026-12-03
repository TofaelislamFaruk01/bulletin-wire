import { getDhakaWeather } from "@/lib/dhaka";
import WeatherIcon from "./WeatherIcon";

/** "☀ 26°C Dhaka" in the header's top strip. */
export default async function WeatherChip() {
  const weather = await getDhakaWeather();
  if (!weather) return null;
  return (
    <span className="inline-flex items-center gap-1.5" title={`${weather.label}, feels like ${weather.feelsLike}°C`}>
      <WeatherIcon name={weather.icon} className="size-4 text-accent" />
      <span className="font-semibold text-ink">{weather.temp}°C</span>
      <span>Dhaka</span>
    </span>
  );
}
