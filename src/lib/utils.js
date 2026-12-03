// Small, pure helpers shared by server and client code.
import { formatClock } from "./i18n/config";

// FNV-1a: a short, stable id for an article, derived from its link.
export function hashString(input) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

// The id is always the last "-" separated part of an article slug.
export function idFromSlug(slug) {
  return slug.split("-").pop();
}

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

export function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

export function stripHtml(html) {
  return decodeEntities(
    String(html ?? "")
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/Continue reading\.*\s*$/i, "")
    .trim();
}

// Cut text at a word boundary, so summaries stay short (we link to the source for the rest).
export function truncateWords(text, maxWords) {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ").replace(/[,;:.!?-]+$/, "") + "…";
}

export function readingTime(text) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// Deterministic (timezone pinned), so server and browser render the same string.
const DATE_OPTIONS = {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
};
const dateFormatters = {
  en: new Intl.DateTimeFormat("en-GB", DATE_OPTIONS),
};
const bnNumber = new Intl.NumberFormat("bn-BD");

const bnDay = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
const dhakaClock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" });

export function formatDate(iso, lang = "en") {
  if (!iso) return "";
  const date = new Date(iso);
  // Intl writes Bangla times with "AM/PM"; Bangla papers say "সকাল ৯:১০" instead.
  if (lang === "bn") return `${bnDay.format(date)}, ${formatClock(dhakaClock.format(date), "bn")}`;
  return dateFormatters.en.format(date);
}

const AGO = {
  en: {
    now: "Just now",
    min: (n) => `${n} min ago`,
    hr: (n) => `${n} hr${n > 1 ? "s" : ""} ago`,
    day: (n) => `${n} day${n > 1 ? "s" : ""} ago`,
  },
  bn: {
    now: "এইমাত্র",
    min: (n) => `${bnNumber.format(n)} মিনিট আগে`,
    hr: (n) => `${bnNumber.format(n)} ঘণ্টা আগে`,
    day: (n) => `${bnNumber.format(n)} দিন আগে`,
  },
};

export function timeAgo(iso, now, lang = "en") {
  if (!iso) return "";
  const t = AGO[lang] ?? AGO.en;
  const seconds = Math.round((now - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return t.now;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return t.min(minutes);
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t.hr(hours);
  const days = Math.round(hours / 24);
  if (days < 7) return t.day(days);
  return formatDate(iso, lang);
}

