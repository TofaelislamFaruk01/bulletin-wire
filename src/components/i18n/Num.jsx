"use client";

import { formatNumber } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/** A number in the reader's digits (৩ on the Bangla site), for server components that don't know the language. */
export default function Num({ value, options }) {
  const { lang } = useLocale();
  return formatNumber(value, lang, options);
}
