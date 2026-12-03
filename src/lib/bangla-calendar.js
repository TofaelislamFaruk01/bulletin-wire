// The Bangla calendar (বঙ্গাব্দ) as used in Bangladesh: Bangla Academy's revised calendar (2019).
// 1 Boishakh is always 14 April. Boishakh to Ashwin have 31 days, Falgun 29 (30 when that
// February is in a Gregorian leap year), the other months 30.
const MONTH_DAYS = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 29, 30];
const DAY_MS = 86_400_000;

const dhakaDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "numeric", day: "numeric", timeZone: "Asia/Dhaka" });
const isLeap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);

/** { day, month (0 = Boishakh … 11 = Chaitra), year } for a moment, on the calendar in Dhaka. */
export function banglaDate(date) {
  const parts = Object.fromEntries(dhakaDate.formatToParts(date).map((p) => [p.type, Number(p.value)]));
  const today = Date.UTC(parts.year, parts.month - 1, parts.day);
  const startYear = today >= Date.UTC(parts.year, 3, 14) ? parts.year : parts.year - 1;

  const days = [...MONTH_DAYS];
  if (isLeap(startYear + 1)) days[10] = 30; // Falgun falls in the next Gregorian year's February

  let offset = Math.round((today - Date.UTC(startYear, 3, 14)) / DAY_MS);
  let month = 0;
  while (offset >= days[month]) offset -= days[month++];
  return { day: offset + 1, month, year: startYear - 593 };
}
