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

// Throws on failure. The cached functions below must throw rather than return null: a thrown
// error is not cached, while a null would be kept (for hours, for prayer times) and the panel
// would stay empty long after the service is back.
async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`${new URL(url).hostname}: HTTP ${res.status}`);
  return res.json();
}

/** Runs a cached loader; on failure logs it and returns null, so the widget just hides. */
async function failSoft(load) {
  try {
    return await load();
  } catch (error) {
    console.warn(`[local] ${error.message}`);
    return null;
  }
}

// WMO weather codes (Open-Meteo) → condition (a dictionary key: local.conditions) and icon name.
function describeWeather(code, isDay) {
  if (code === 0) return { condition: "clear", icon: isDay ? "sun" : "moon" };
  if (code <= 2) return { condition: "partly-cloudy", icon: isDay ? "cloud-sun" : "cloud-moon" };
  if (code === 3) return { condition: "overcast", icon: "cloud" };
  if (code <= 48) return { condition: "fog", icon: "fog" };
  if (code <= 57) return { condition: "drizzle", icon: "drizzle" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { condition: "rain", icon: "rain" };
  if (code <= 77 || code === 85 || code === 86) return { condition: "snow", icon: "snow" };
  return { condition: "storm", icon: "storm" };
}

/** Current weather at a point (Open-Meteo), or null. */
export const getWeather = (lat, lon) => failSoft(() => fetchWeather(lat, lon));

async function fetchWeather(lat, lon) {
  "use cache";
  cacheLife("news");
  cacheTag("weather");

  const data = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day" +
      "&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto"
  );
  const c = data?.current;
  if (!c) throw new Error("open-meteo: no current weather");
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

/** Today's prayer times at a point (AlAdhan), or null. */
export const getPrayerTimes = (lat, lon, country) => failSoft(() => fetchPrayerTimes(lat, lon, country));

async function fetchPrayerTimes(lat, lon, country) {
  "use cache";
  cacheLife("hours");
  cacheTag("prayer");

  const params = SOUTH_ASIA.has(country) ? "&method=1&school=1" : "";
  const data = await getJson(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}${params}`);
  const t = data?.data?.timings;
  if (!t) throw new Error("aladhan: no timings");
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
    // Month as a number (1–12), so each language can name it.
    hijri: hijri?.month?.number ? { day: Number(hijri.day), month: hijri.month.number, year: Number(hijri.year) } : null,
  };
}

// Names are in the dictionaries (local.currencies).
const CURRENCIES = ["USD", "EUR", "GBP", "SAR", "AED", "INR"];

/** Taka value of common currencies (ExchangeRate-API open access, updated daily), or null. Same for everyone. */
export const getTakaRates = () => failSoft(fetchTakaRates);

async function fetchTakaRates() {
  "use cache";
  cacheLife("hours");
  cacheTag("taka-rates");

  const data = await getJson("https://open.er-api.com/v6/latest/USD");
  const rates = data?.rates;
  if (data?.result !== "success" || !rates?.BDT) throw new Error("open.er-api.com: no BDT rate");
  return {
    rates: CURRENCIES.filter((code) => rates[code]).map((code) => ({ code, bdt: rates.BDT / rates[code] })),
    updated: data.time_last_update_utc ? new Date(data.time_last_update_utc).toISOString() : null,
  };
}
