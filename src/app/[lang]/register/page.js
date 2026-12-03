import AuthShell from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";
import { alternates, dictionaryFor } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: dictionaryFor(lang).auth.registerMetaTitle,
    alternates: alternates(lang, "/register"),
    robots: { index: false },
  };
}

export default async function RegisterPage({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <AuthShell title={t.auth.registerTitle} subtitle={t.auth.registerSubtitle}>
      <RegisterForm />
    </AuthShell>
  );
}
