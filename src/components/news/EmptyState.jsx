import Link from "@/components/i18n/Link";
import { Newspaper } from "lucide-react";
import { getDictionary } from "@/lib/i18n/server";

/** A friendly full-page message. Defaults to "the news feeds are unreachable". */
export default async function EmptyState({ title, message, action }) {
  const t = await getDictionary();
  const button = action === undefined ? { href: "/", label: t.errors.backHome } : action;
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <Newspaper className="size-10 text-faint" strokeWidth={1.5} />
      <h1 className="mt-4 font-serif text-2xl font-bold">{title ?? t.errors.emptyTitle}</h1>
      <p className="mt-2 text-muted">{message ?? t.errors.emptyMessage}</p>
      {button && (
        <Link href={button.href} className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85">
          {button.label}
        </Link>
      )}
    </div>
  );
}
