import { Droplets } from "lucide-react";
import { getDhakaWeather, getPrayerTimes, getTakaRates } from "@/lib/dhaka";
import WeatherIcon from "./WeatherIcon";
import PrayerTimes from "./PrayerTimes";

const card = "rounded-2xl border border-rule bg-surface p-5";
const title = "mb-4 text-xs font-bold uppercase tracking-widest text-faint";

const taka = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Weather, prayer times and exchange rates for Dhaka. Each card hides if its service is down. */
export default async function DhakaToday() {
  const [weather, prayer, rates] = await Promise.all([getDhakaWeather(), getPrayerTimes(), getTakaRates()]);
  if (!weather && !prayer && !rates) return null;

  return (
    <section aria-label="Dhaka today">
      <h2 className="mb-5 flex items-center gap-2 border-t-2 border-ink pt-3 font-serif text-2xl font-bold tracking-tight">
        Dhaka today
      </h2>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr]">
        {weather && (
          <div className={card}>
            <h3 className={title}>Weather</h3>
            <div className="flex items-center gap-4">
              <WeatherIcon name={weather.icon} className="size-14 text-accent" strokeWidth={1.5} />
              <div>
                <p className="font-serif text-5xl font-bold leading-none tabular-nums">{weather.temp}°</p>
                <p className="mt-1 text-sm text-muted">{weather.label}</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-rule pt-4 text-center text-xs">
              <div>
                <dt className="text-faint">High / Low</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">
                  {weather.high}° / {weather.low}°
                </dd>
              </div>
              <div>
                <dt className="text-faint">Feels like</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{weather.feelsLike}°</dd>
              </div>
              <div>
                <dt className="text-faint">Humidity</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold tabular-nums">
                  <Droplets className="size-3" aria-hidden="true" />
                  {weather.humidity}%
                </dd>
              </div>
            </dl>
          </div>
        )}

        {prayer && (
          <div className={card}>
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h3 className={`${title} mb-0`}>Prayer times</h3>
              {prayer.hijri && <p className="text-xs text-faint">{prayer.hijri}</p>}
            </div>
            <PrayerTimes times={prayer.times} />
          </div>
        )}

        {rates && (
          <div className={`${card} md:col-span-2 lg:col-span-1`}>
            <h3 className={title}>Taka rates</h3>
            <table className="w-full text-sm">
              <caption className="sr-only">Value of one unit of each currency in Bangladeshi taka</caption>
              <tbody className="divide-y divide-rule">
                {rates.rates.map((r) => (
                  <tr key={r.code}>
                    <th scope="row" className="py-1.5 text-left font-normal">
                      <span className="font-semibold">{r.code}</span> <span className="text-faint">{r.name}</span>
                    </th>
                    <td className="py-1.5 text-right font-semibold tabular-nums">
                      <span lang="bn" className="mr-1 text-faint">৳</span>
                      {taka.format(r.bdt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] text-faint">
              Mid-market rates, updated daily.{" "}
              <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline">
                Rates by Exchange Rate API
              </a>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
