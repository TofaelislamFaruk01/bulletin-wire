import "server-only";
import { cacheLife, cacheTag } from "next/cache";

// Free, keyless services for the local widgets. Each one fails soft (returns null).
const TIMEOUT = 8000;

export const DEFAULT_LOCATION = { city: "Dhaka", country: "BD", lat: 23.81, lon: 90.41, detected: false };

/**
 * The visitor's approximate location from their IP address. Vercel adds these headers to
 * every request for free; the IP itself never leaves Vercel. Elsewhere (and in local
 * development) the headers are missing, so we fall back to Dhaka.
 */
export function locationFromHeaders(headers) {
  const lat = parseFloat(headers.get("x-vercel-ip-latitude"));
  const lon = parseFloat(headers.get("x-vercel-ip-longitude"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return DEFAULT_LOCATION;

  let city = headers.get("x-vercel-ip-city");
  try {
    city = city ? decodeURIComponent(city) : null;
  } catch {}
  return {
    city: city || null,
    country: headers.get("x-vercel-ip-country") || null,
    // Rounded to ~10 km: plenty for weather and prayer times, and nearby visitors share a cache entry.
    lat: Math.round(lat * 10) / 10,
    lon: Math.round(lon * 10) / 10,
    detected: true,
  };
}

async function getJson(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn(`[local] ${new URL(url).hostname} failed: ${error.message}`);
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

/** Current weather at a point (Open-Meteo). */
export async function getWeather(lat, lon) {
  "use cache";
  cacheLife("news");
  cacheTag("weather");

  const data = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day" +
      "&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto"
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

// South Asia uses the Karachi method with Hanafi Asr; elsewhere AlAdhan picks the local authority.
const SOUTH_ASIA = new Set(["BD", "IN", "PK", "AF", "NP", "LK"]);

/** Today's prayer times at a point (AlAdhan). */
export async function getPrayerTimes(lat, lon, country) {
  "use cache";
  cacheLife("hours");
  cacheTag("prayer");

  const params = SOUTH_ASIA.has(country) ? "&method=1&school=1" : "";
  const data = await getJson(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}${params}`);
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
    timezone: data.data.meta?.timezone ?? "Asia/Dhaka",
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

/** Taka value of common currencies (ExchangeRate-API open access, updated daily). Same for everyone. */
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
