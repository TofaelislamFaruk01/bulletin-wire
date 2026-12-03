import { alternates, dictionaryFor } from "@/lib/i18n";
import SavedList from "./SavedList";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: dictionaryFor(lang).bookmarks.title,
    alternates: alternates(lang, "/bookmarks"),
    robots: { index: false },
  };
}

// The list itself loads in the browser: it is read from Firestore with the reader's own
// sign-in, and firestore.rules lets each reader see only their own saved stories.
export default async function BookmarksPage({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <header className="mb-8 border-b border-rule pb-6">
        <h1 className="font-serif text-4xl font-bold tracking-tight">{t.bookmarks.title}</h1>
        <p className="mt-2 text-muted">{t.bookmarks.subtitle}</p>
      </header>
      <SavedList />
    </div>
  );
}
