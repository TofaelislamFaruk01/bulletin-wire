// Languages, URLs and formatting shared by server and browser code.
// English lives at "/", Bangla at "/bn". The words themselves are in ./en.js and ./bn.js.

export const LOCALES = ["en", "bn"];
export const DEFAULT_LOCALE = "en";

export const hasLocale = (value) => LOCALES.includes(value);

/** "/category/sports" → "/bn/category/sports" in Bangla, unchanged in English. */
export function localePath(lang, path = "/") {
  if (!path.startsWith("/") || path.startsWith("//")) return path; // external or relative
  if (lang !== "bn") return path;
  return path === "/" ? "/bn" : `/bn${path}`;
}

/**
 * The same page in the other language: "/bn/search?q=x" ↔ "/search?q=x".
 * English pages are served from /en/... behind a rewrite (see proxy.js), and usePathname()
 * can report that inner path, so "/en" is stripped too.
 */
export function switchLocalePath(pathname, to) {
  const prefix = LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  const bare = prefix ? pathname.slice(prefix.length + 1) : pathname;
  return localePath(to, bare || "/");
}

/** canonical + hreflang links for a page, from its English path. */
export function alternates(lang, path) {
  return {
    canonical: localePath(lang, path),
    languages: { en: path, bn: localePath("bn", path), "x-default": path },
  };
}

/** Fills "{name}" placeholders: fmt("{n} results", { n: 3 }). */
export function fmt(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

/**
 * Like fmt, but values can be React elements, so part of a sentence can be bold.
 * Returns an array to render: rich("No stories match {q}", { q: <strong>…</strong> }).
 */
export function rich(template, vars = {}) {
  return String(template)
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) => {
      const key = part.match(/^\{(\w+)\}$/)?.[1];
      return key && key in vars ? vars[key] : part;
    });
}

const numberFormats = new Map();

/** Numbers in the reader's digits: 25 → "২৫" in Bangla. */
export function formatNumber(value, lang = "en", options) {
  const key = `${lang}|${JSON.stringify(options ?? {})}`;
  if (!numberFormats.has(key)) numberFormats.set(key, new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-GB", options));
  return numberFormats.get(key).format(value);
}

// Bangla names the part of the day instead of AM/PM: "ভোর ৪:৫৫", "সন্ধ্যা ৬:১০".
function banglaDayPart(hour) {
  if (hour >= 4 && hour < 6) return "ভোর";
  if (hour >= 6 && hour < 12) return "সকাল";
  if (hour >= 12 && hour < 15) return "দুপুর";
  if (hour >= 15 && hour < 18) return "বিকেল";
  if (hour >= 18 && hour < 20) return "সন্ধ্যা";
  return "রাত";
}

/**
 * "17:05" → "5:05 PM" in English, "বিকেল ৫:০৫" in Bangla.
 * `dayPart: false` drops "বিকেল" where the context already says it (prayer names).
 */
export function formatClock(hhmm, lang = "en", { dayPart = true } = {}) {
  const [h, m] = String(hhmm).split(":").map(Number);
  const hour12 = ((h + 11) % 12) + 1;
  if (lang === "bn") {
    const clock = `${formatNumber(hour12, "bn")}:${formatNumber(m, "bn", { minimumIntegerDigits: 2 })}`;
    return dayPart ? `${banglaDayPart(h)} ${clock}` : clock;
  }
  return `${hour12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
