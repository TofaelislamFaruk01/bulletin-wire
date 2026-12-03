import { Suspense } from "react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      {/* The paper's red rule on top (as on the share image); warm fields inside a white card. */}
      <div className="rounded-2xl border border-t-4 border-rule border-t-accent bg-surface p-6 shadow-[0_8px_30px_-12px_rgb(22_20_15/0.18)] sm:p-10">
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
