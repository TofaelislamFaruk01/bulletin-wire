"use client";

import { createContext, useContext } from "react";
import { dictionaryFor } from "@/lib/i18n";

const LocaleContext = createContext("en");

/** Makes the page's language available to every client component below it. */
export function LocaleProvider({ lang, children }) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}

/** { lang, t }: the page's language and its dictionary. */
export function useLocale() {
  const lang = useContext(LocaleContext);
  return { lang, t: dictionaryFor(lang) };
}
