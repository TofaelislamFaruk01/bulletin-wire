"use client";

import NextLink from "next/link";
import { localePath } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/**
 * next/link that keeps the reader in their language: href="/search" goes to
 * "/bn/search" on the Bangla site. Pass a full URL or `locale` to opt out.
 * A link to the other language is a plain <a>, a full page load: see OtherEditionLink.
 */
export default function Link({ href, locale, ...props }) {
  const { lang } = useLocale();
  const target = typeof href === "string" ? localePath(locale ?? lang, href) : href;
  if (locale && locale !== lang && typeof target === "string") return <OtherEditionLink href={target} {...props} />;
  return <NextLink href={target} {...props} />;
}

/**
 * The English and Bangla editions have separate root layouts. A client-side switch between them
 * re-renders <html> in the browser without running the theme script (so dark mode can drop, and
 * React warns about the <script>), and prefetching it fails and is retried. A full load avoids both.
 */
export function OtherEditionLink({ prefetch, scroll, replace, ...props }) {
  return <a {...props} />;
}
