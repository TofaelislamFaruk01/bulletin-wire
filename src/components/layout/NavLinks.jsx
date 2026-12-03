"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

const LINKS = [{ href: "/", label: "Home" }, ...CATEGORIES.map((c) => ({ href: `/category/${c.slug}`, label: c.name }))];

function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname?.startsWith(href);
}

export function NavLinkList({ pathname = null }) {
  return (
    <ul className="no-scrollbar flex items-center gap-1 overflow-x-auto">
      {LINKS.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative block px-3 py-3 text-[13px] font-semibold uppercase tracking-wide transition-colors ${
                active ? "text-accent" : "text-ink/80 hover:text-ink"
              }`}
            >
              {label}
              <span
                className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent transition-transform ${
                  active ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Section links with the current one highlighted. */
export default function NavLinks() {
  return <NavLinkList pathname={usePathname()} />;
}
