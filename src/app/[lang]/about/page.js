import Link from "@/components/i18n/Link";
import { alternates, dictionaryFor, rich } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return { title: t.about.kicker, description: t.about.metaDescription, alternates: alternates(lang, "/about") };
}

export default async function AboutPage({ params }) {
  const { lang } = await params;
  const { about } = dictionaryFor(lang);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">{about.kicker}</p>
      <h1 className="mt-2 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{about.title}</h1>
      <p className="mt-6 font-serif text-xl leading-relaxed text-muted">{about.intro}</p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-rule bg-surface p-6">
          <h2 className="font-serif text-xl font-bold">{about.sourcesTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{about.sourcesText}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {about.sources.map((s) => (
              <li key={s} className="rounded-full border border-rule px-3 py-1 text-xs font-medium">
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-rule bg-surface p-6">
          <h2 className="font-serif text-xl font-bold">{about.builtTitle}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {about.built.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12 border-t border-rule pt-8">
        <h2 className="font-serif text-2xl font-bold">{about.whyTitle}</h2>
        <p className="mt-3 leading-relaxed text-muted">{about.whyText}</p>
        <p className="mt-6 text-sm text-faint">
          {rich(about.madeBy, { name: <strong key="name" className="text-ink">{about.author}</strong> })}
        </p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85">
          {about.cta}
        </Link>
      </section>
    </div>
  );
}
