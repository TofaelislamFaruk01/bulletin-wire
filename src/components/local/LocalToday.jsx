import { getTakaRates } from "@/lib/local";
import LocalPanels from "./LocalPanels";

const taka = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Weather and prayer times for the visitor's area (loaded in the browser),
 * next to taka exchange rates (the same for everyone, so rendered with the cached page).
 */
export default async function LocalToday() {
  const rates = await getTakaRates();

  return (
    <LocalPanels>
      {rates && (
        <div className="rounded-2xl border border-rule bg-surface p-5 md:col-span-2 lg:col-span-1">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-faint">Taka rates</h3>
          <table className="w-full text-sm">
            <caption className="sr-only">Value of one unit of each currency in Bangladeshi taka</caption>
            <tbody className="divide-y divide-rule">
              {rates.rates.map((r) => (
                <tr key={r.code}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    <span className="font-semibold">{r.code}</span> <span className="text-faint">{r.name}</span>
                  </th>
                  <td className="py-1.5 text-right font-semibold tabular-nums">
                    <span lang="bn" className="mr-1 text-faint">
                      ৳
                    </span>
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
    </LocalPanels>
  );
}
