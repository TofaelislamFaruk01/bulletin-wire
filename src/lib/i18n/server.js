// The language of the page being rendered, read from the [lang] root segment.
// (next/root-params only works in server components, which is what we want here.)
import { lang as rootLang } from "next/root-params";
import { dictionaryFor, hasLocale } from "./index";

export async function getLang() {
  const value = await rootLang();
  return hasLocale(value) ? value : "en";
}

export async function getDictionary() {
  return dictionaryFor(await getLang());
}
