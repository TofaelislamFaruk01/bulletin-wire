import { GridSkeleton } from "@/components/news/Skeletons";
import { getDictionary } from "@/lib/i18n/server";

export default async function Loading() {
  const t = await getDictionary();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6" aria-busy="true" aria-label={t.section.loading}>
      <div className="mb-10 h-20 w-64 animate-pulse rounded bg-rule" />
      <GridSkeleton />
    </div>
  );
}
