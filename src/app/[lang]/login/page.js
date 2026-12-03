import AuthShell from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";
import { alternates, dictionaryFor } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: dictionaryFor(lang).auth.signIn, alternates: alternates(lang, "/login"), robots: { index: false } };
}

export default async function LoginPage({ params }) {
  const { lang } = await params;
  const t = dictionaryFor(lang);
  return (
    <AuthShell title={t.auth.loginTitle} subtitle={t.auth.loginSubtitle}>
      <LoginForm />
    </AuthShell>
  );
}
