import { GridSkeleton } from "@/components/news/Skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6" aria-busy="true" aria-label="Loading section">
      <div className="mb-10 h-20 w-64 animate-pulse rounded bg-rule" />
      <GridSkeleton />
    </div>
  );
}
