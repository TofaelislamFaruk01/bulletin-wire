import EmptyState from "@/components/news/EmptyState";
import { getDictionary } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getDictionary();
  return { title: t.errors.notFoundMeta };
}

export default async function NotFound() {
  const t = await getDictionary();
  return (
    <EmptyState
      title={t.errors.notFoundTitle}
      message={t.errors.notFoundMessage}
      action={{ href: "/", label: t.errors.frontPage }}
    />
  );
}
