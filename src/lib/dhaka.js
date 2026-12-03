import "server-only";
import { cacheLife, cacheTag } from "next/cache";

// Free, keyless services for the "Dhaka today" widgets. Each one fails soft (returns null).
const TIMEOUT = 8000;

async function getJson(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn(`[dhaka] ${new URL(url).hostname} failed: ${error.message}`);
    return null;
  }
}

// WMO weather codes (Open-Meteo) → label and icon name.
function describeWeather(code, isDay) {
  if (code === 0) return { label: "Clear", icon: isDay ? "sun" : "moon" };
  if (code <= 2) return { label: "Partly cloudy", icon: isDay ? "cloud-sun" : "cloud-moon" };
  if (code === 3) return { label: "Overcast", icon: "cloud" };
  if (code <= 48) return { label: "Haze / fog", icon: "fog" };
  if (code <= 57) return { label: "Drizzle", icon: "drizzle" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: "Rain", icon: "rain" };
  if (code <= 77 || code === 85 || code === 86) return { label: "Snow", icon: "snow" };
  return { label: "Thunderstorm", icon: "storm" };
}

/** Current weather in Dhaka (Open-Meteo). */
export async function getDhakaWeather() {
  "use cache";
  cacheLife("news");
  cacheTag("dhaka-weather");

  const data = await getJson(
    "https://api.open-meteo.com/v1/forecast?latitude=23.81&longitude=90.41" +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day" +
      "&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FDhaka"
  );
  const c = data?.current;
  if (!c) return null;
  return {
    temp: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    humidity: c.relative_humidity_2m,
    high: Math.round(data.daily?.temperature_2m_max?.[0] ?? c.temperature_2m),
    low: Math.round(data.daily?.temperature_2m_min?.[0] ?? c.temperature_2m),
    ...describeWeather(c.weather_code, c.is_day === 1),
  };
}

/** Today's prayer times for Dhaka (AlAdhan, Karachi method, Hanafi Asr: as used in Bangladesh). */
export async function getPrayerTimes() {
  "use cache";
  cacheLife("hours");
  cacheTag("dhaka-prayer");

  const data = await getJson("https://api.aladhan.com/v1/timingsByCity?city=Dhaka&country=Bangladesh&method=1&school=1");
  const t = data?.data?.timings;
  if (!t) return null;
  const hijri = data.data.date?.hijri;
  return {
    times: [
      { name: "Fajr", time: t.Fajr },
      { name: "Sunrise", time: t.Sunrise },
      { name: "Dhuhr", time: t.Dhuhr },
      { name: "Asr", time: t.Asr },
      { name: "Maghrib", time: t.Maghrib },
      { name: "Isha", time: t.Isha },
    ],
    hijri: hijri ? `${hijri.day} ${hijri.month?.en} ${hijri.year} AH` : null,
  };
}

const CURRENCIES = [
  { code: "USD", name: "US dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British pound" },
  { code: "SAR", name: "Saudi riyal" },
  { code: "AED", name: "UAE dirham" },
  { code: "INR", name: "Indian rupee" },
];

/** Taka value of common currencies (ExchangeRate-API open access, updated daily). */
export async function getTakaRates() {
  "use cache";
  cacheLife("hours");
  cacheTag("taka-rates");

  const data = await getJson("https://open.er-api.com/v6/latest/USD");
  const rates = data?.rates;
  if (data?.result !== "success" || !rates?.BDT) return null;
  return {
    rates: CURRENCIES.filter((c) => rates[c.code]).map((c) => ({ ...c, bdt: rates.BDT / rates[c.code] })),
    updated: data.time_last_update_utc ? new Date(data.time_last_update_utc).toISOString() : null,
  };
}
