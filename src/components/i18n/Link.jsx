"use client";

import NextLink from "next/link";
import { localePath } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/**
 * next/link that keeps the reader in their language: href="/search" goes to
 * "/bn/search" on the Bangla site. Pass a full URL or `locale` to opt out.
 */
export default function Link({ href, locale, prefetch, ...props }) {
  const { lang } = useLocale();
  const target = typeof href === "string" ? localePath(locale ?? lang, href) : href;
  const otherEdition = locale && locale !== lang;
  return <NextLink href={target} prefetch={otherEdition ? false : prefetch} {...props} />;
}
