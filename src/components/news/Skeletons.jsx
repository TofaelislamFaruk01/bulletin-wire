const bar = "animate-pulse rounded bg-rule";

export function CardSkeleton() {
  return (
    <div>
      <div className={`${bar} aspect-[3/2] w-full rounded-none`} />
      <div className={`${bar} mt-3 h-3 w-16`} />
      <div className={`${bar} mt-2 h-5 w-full`} />
      <div className={`${bar} mt-2 h-5 w-3/4`} />
      <div className={`${bar} mt-3 h-3 w-24`} />
    </div>
  );
}

export function GridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ArticleSkeleton({ label }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6" aria-busy="true" aria-label={label}>
      <div className="lg:w-2/3">
        <div className={`${bar} h-3 w-32`} />
        <div className={`${bar} mt-5 h-10 w-full`} />
        <div className={`${bar} mt-3 h-10 w-2/3`} />
        <div className={`${bar} mt-8 h-12 w-full`} />
        <div className={`${bar} mt-8 aspect-[16/9] w-full rounded-none`} />
      </div>
    </div>
  );
}
