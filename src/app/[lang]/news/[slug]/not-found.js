import EmptyState from "@/components/news/EmptyState";
import { getDictionary } from "@/lib/i18n/server";

export default async function StoryNotFound() {
  const t = await getDictionary();
  return (
    <EmptyState
      title={t.article.notFoundTitle}
      message={t.article.notFoundMessage}
      action={{ href: "/search", label: t.article.searchNews }}
    />
  );
}
