import Link from "next/link";

export const metadata = {
  title: "About us",
  description: "What The Bulletin Wire is, where our news comes from, and how it is built.",
};

const SOURCES = ["BBC News", "Al Jazeera", "Prothom Alo", "The Business Standard"];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">About us</p>
      <h1 className="mt-2 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        News that is clear, fast and easy to read.
      </h1>
      <p className="mt-6 font-serif text-xl leading-relaxed text-muted">
        The Bulletin Wire brings together the latest stories from Bangladesh and around the world in one clean,
        fast front page, updated throughout the day.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-rule bg-surface p-6">
          <h2 className="font-serif text-xl font-bold">Where the news comes from</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Headlines and short summaries come from the public feeds of trusted publishers. Every story links back to
            the original, so the reporting stays with the people who did it.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SOURCES.map((s) => (
              <li key={s} className="rounded-full border border-rule px-3 py-1 text-xs font-medium">
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-rule bg-surface p-6">
          <h2 className="font-serif text-xl font-bold">How it is built</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Next.js with server rendering and caching, so pages load fast and rank in search</li>
            <li>Tailwind CSS, with dark mode and a mobile-first layout</li>
            <li>Firebase Authentication, with tokens verified on the server</li>
            <li>Firestore for saved stories</li>
          </ul>
        </section>
      </div>

      <section className="mt-12 border-t border-rule pt-8">
        <h2 className="font-serif text-2xl font-bold">Why I built it</h2>
        <p className="mt-3 leading-relaxed text-muted">
          The Bulletin Wire started as a learning project and grew into a modern news portal: real-time feeds,
          search, saved stories and secure sign-in, built the way production news sites are.
        </p>
        <p className="mt-6 text-sm text-faint">
          Made by <strong className="text-ink">Tofael Islam Faruk</strong>.
        </p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85">
          Read today&apos;s news
        </Link>
      </section>
    </div>
  );
}
