import { Suspense } from "react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    // Flat, like the rest of the paper: a heavy rule on top instead of a card.
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="border-t-2 border-ink pt-8">
        <h1 className="text-center font-serif text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-center text-sm text-muted">{subtitle}</p>
        <div className="mt-8">
          {/* The forms read ?next= from the URL, which is only known in the browser. */}
          <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-rule/50" />}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
