import AuthShell from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";

export const metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="Free. Save stories and read them on any device.">
      <RegisterForm />
    </AuthShell>
  );
}
