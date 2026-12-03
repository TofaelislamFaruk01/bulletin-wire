import { Suspense } from "react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-rule bg-surface p-6 shadow-sm sm:p-10">
        <h1 className="text-center font-serif text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-center text-sm text-muted">{subtitle}</p>
        <div className="mt-8">
          {/* The forms read ?next= from the URL, which is only known in the browser. */}
          <Suspense fallback={<div className="h-80 animate-pulse rounded-lg bg-rule/50" />}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
