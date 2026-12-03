import { getTakaRates } from "@/lib/local";
import { formatNumber } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n/server";
import LocalPanels from "./LocalPanels";

/**
 * Weather and prayer times for the visitor's area (loaded in the browser),
 * next to taka exchange rates (the same for everyone, so rendered with the cached page).
 */
export default async function LocalToday() {
  const [t, rates] = await Promise.all([getDictionary(), getTakaRates()]);

  return (
    <LocalPanels>
      {rates && (
        <div className="rounded-2xl border border-rule bg-surface p-5 md:col-span-2 lg:col-span-1">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-faint">{t.local.rates}</h3>
          <table className="w-full text-sm">
            <caption className="sr-only">{t.local.ratesCaption}</caption>
            <tbody className="divide-y divide-rule">
              {rates.rates.map((r) => (
                <tr key={r.code}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    <span lang="en" className="font-semibold">
                      {r.code}
                    </span>{" "}
                    <span className="text-faint">{t.local.currencies[r.code]}</span>
                  </th>
                  <td className="py-1.5 text-right font-semibold tabular-nums">
                    <span lang="bn" className="mr-1 text-faint">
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
