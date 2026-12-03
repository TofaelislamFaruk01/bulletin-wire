"use client";

import { useNow } from "@/lib/use-now";
import { useLocale } from "@/components/i18n/LocaleProvider";

const OPTIONS = { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" };
const formats = {
  en: new Intl.DateTimeFormat("en-GB", OPTIONS),
  bn: new Intl.DateTimeFormat("bn-BD", OPTIONS),
};

export default function DateLine() {
  const now = useNow();
  const { lang } = useLocale();
  // Reserve the space on the server, so nothing shifts when the date appears.
  return <span className="inline-block min-w-[14rem]">{now ? formats[lang].format(now) : " "}</span>;
}
