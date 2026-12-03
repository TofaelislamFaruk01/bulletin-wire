import { NextResponse } from "next/server";

/**
 * Language routing. Every page lives under app/[lang], but English keeps the plain URLs:
 *   /category/sports    → served by /en/category/sports (rewrite, the URL stays the same)
 *   /bn/category/sports → Bangla, as is
 *   /en/...             → redirected to the plain URL, so each page has one address
 *   /bangla             → the old Bangla edition, redirected to /bn
 */
export function proxy(request) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (pathname === "/bangla" || pathname.startsWith("/bangla/")) {
    url.pathname = "/bn";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/bn" || pathname.startsWith("/bn/")) return NextResponse.next();

  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Not for API routes, Next.js internals, generated images and files with an extension.
  matcher: ["/((?!api/|_next/|icon|apple-icon|opengraph-image|sitemap\\.xml|robots\\.txt|.*\\.[a-z0-9]+$).*)"],
};
