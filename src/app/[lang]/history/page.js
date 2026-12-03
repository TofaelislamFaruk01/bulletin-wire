import { alternates, dictionaryFor } from "@/lib/i18n";
import HistoryList from "./HistoryList";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: dictionaryFor(lang).history.title,
    alternates: alternates(lang, "/history"),
    robots: { index: false },
  };
}

// The list lives in the reader's browser (localStorage), so it is drawn there.
export default async function HistoryPage({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <header className="mb-6 border-b border-rule pb-6">
        <h1 className="font-serif text-4xl font-bold tracking-tight">{t.history.title}</h1>
        <p className="mt-2 text-muted">{t.history.subtitle}</p>
      </header>
      <HistoryList />
    </div>
  );
}
