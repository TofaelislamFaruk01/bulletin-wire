import { ArticleSkeleton } from "@/components/news/Skeletons";
import { getDictionary } from "@/lib/i18n/server";

export default async function Loading() {
  const t = await getDictionary();
  return <ArticleSkeleton label={t.article.loading} />;
}
