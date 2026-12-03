import Link from "next/link";
import { Newspaper } from "lucide-react";

export default function EmptyState({
  title = "News is taking a moment to arrive",
  message = "We couldn't reach our news sources right now. Please try again in a few minutes.",
  action = { href: "/", label: "Back to the front page" },
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <Newspaper className="size-10 text-faint" strokeWidth={1.5} />
      <h1 className="mt-4 font-serif text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{message}</p>
      {action && (
        <Link href={action.href} className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85">
          {action.label}
        </Link>
      )}
    </div>
  );
}
