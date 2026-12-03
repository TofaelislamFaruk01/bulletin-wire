import { getTakaRates } from "@/lib/local";
import { formatNumber } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n/server";
import LocalPanels from "./LocalPanels";
import { column, columnTitle } from "./styles";

/**
 * Weather and prayer times for the visitor's area (loaded in the browser),
 * next to taka exchange rates (the same for everyone, so rendered with the cached page).
 */
export default async function LocalToday() {
  const [t, rates] = await Promise.all([getDictionary(), getTakaRates()]);

  return (
    <LocalPanels>
      {rates && (
        <div className={`${column} md:col-span-2 lg:col-span-4`}>
          <h3 className={columnTitle}>
            <span className="size-2 rounded-full bg-accent" /> {t.local.rates}
          </h3>
          <table className="w-full border-y border-rule text-sm">
            <caption className="sr-only">{t.local.ratesCaption}</caption>
            <tbody className="divide-y divide-rule">
              {rates.rates.map((r) => (
                <tr key={r.code}>
                  <th scope="row" className="py-2 text-left font-normal">
                    <span lang="en" className="font-semibold">
                      {r.code}
                    </span>{" "}
                    <span className="text-muted">{t.local.currencies[r.code]}</span>
                  </th>
                  <td className="py-2 text-right font-semibold tabular-nums">
                    <span lang="bn" className="font-bn-system mr-1 font-normal text-faint">
                      ৳
                    </span>
                    {formatNumber(r.bdt, t.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-faint">
            {t.local.ratesNote}{" "}
            <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline">
              {t.local.ratesBy}
            </a>
          </p>
        </div>
      )}
    </LocalPanels>
  );
}
