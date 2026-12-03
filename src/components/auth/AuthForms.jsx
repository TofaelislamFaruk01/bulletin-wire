"use client";

import { useState } from "react";
import Link from "@/components/i18n/Link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { authErrorMessage, useAuth } from "./AuthProvider";
import { fmt, localePath, rich } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Only same-site paths, so ?next= can't send people to another website.
// ?next= is a full path (already "/bn/…" on the Bangla site); without one, go to the front page.
function safeNext(value, lang) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : localePath(lang, "/");
}

const input =
  "w-full rounded-lg border border-rule bg-paper px-4 py-2.5 text-[15px] outline-none transition placeholder:text-faint focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10";
const label = "mb-1.5 block text-sm font-medium";

function Field({ id, labelText, error, children }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {labelText}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordInput({ id, name, autoComplete, invalid }) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`${input} pr-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded text-faint hover:text-ink"
        aria-label={visible ? t.auth.hidePassword : t.auth.showPassword}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function SubmitButton({ busy, children }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-3 text-sm font-semibold text-paper transition hover:opacity-85 disabled:opacity-60"
    >
      {busy && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

function GoogleButton({ onDone, setError }) {
  const { signInWithGoogle } = useAuth();
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const click = async () => {
    setBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
      onDone();
    } catch (e) {
      setError(authErrorMessage(e, t));
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={click}
      disabled={busy}
      className="flex w-full items-center justify-center gap-3 rounded-lg border border-rule bg-paper py-2.5 text-sm font-semibold transition hover:border-ink hover:bg-surface disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
        <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.2-4.7 3.2-8z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
      </svg>
      {t.auth.google}
    </button>
  );
}

function Divider() {
  const { t } = useLocale();
  return (
    <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-faint">
      <span className="h-px flex-1 bg-rule" /> {t.auth.or} <span className="h-px flex-1 bg-rule" />
    </div>
  );
}

function NotConfigured() {
  const { t } = useLocale();
  return (
    <p className="mb-6 rounded-lg border border-accent/30 bg-accent-soft p-3 text-sm text-accent">
      {rich(t.auth.notConfigured, {
        vars: <code key="vars">NEXT_PUBLIC_FIREBASE_*</code>,
        file: <code key="file">.env.local</code>,
      })}
    </p>
  );
}

export function LoginForm() {
  const { signIn, resetPassword, configured } = useAuth();
  const { lang, t } = useLocale();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), lang);
  const home = localePath(lang, "/");
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const done = () => {
    router.replace(next);
    router.refresh();
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await signIn(String(form.get("email")).trim(), String(form.get("password")));
      done();
    } catch (err) {
      setError(authErrorMessage(err, t));
      setBusy(false);
    }
  };

  const forgot = async () => {
    const email = document.getElementById("login-email")?.value.trim();
    setNotice(null);
    if (!email) return setError(t.auth.forgotNeedsEmail);
    try {
      await resetPassword(email);
      setError(null);
      setNotice(fmt(t.auth.resetSent, { email }));
    } catch (err) {
      setError(authErrorMessage(err, t));
    }
  };

  return (
    <>
      {!configured && <NotConfigured />}
      <GoogleButton onDone={done} setError={setError} />
      <Divider />
      <form onSubmit={submit} className="space-y-4">
        <Field id="login-email" labelText={t.auth.email}>
          <input id="login-email" name="email" type="email" autoComplete="email" required className={input} />
        </Field>
        <Field id="login-password" labelText={t.auth.password}>
          <PasswordInput id="login-password" name="password" autoComplete="current-password" />
        </Field>
        <div className="flex justify-end">
          <button type="button" onClick={forgot} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
            {t.auth.forgot}
          </button>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-accent-soft p-3 text-sm text-accent">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
            {notice}
          </p>
        )}
        <SubmitButton busy={busy}>{t.auth.signIn}</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {t.auth.newHere}{" "}
        <Link href={`/register${next !== home ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-accent hover:underline">
          {t.auth.createAccount}
        </Link>
      </p>
    </>
  );
}

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{1,59}$/u; // any language, so Bangla names work too
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function validate({ name, email, photoURL, password }, messages) {
  const errors = {};
  if (!NAME_RE.test(name)) errors.name = messages.name;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = messages.email;
  if (photoURL) {
    try {
      const url = new URL(photoURL);
      if (url.protocol !== "https:") errors.photoURL = messages.photoProtocol;
    } catch {
      errors.photoURL = messages.photoUrl;
    }
  }
  if (!PASSWORD_RE.test(password)) errors.password = messages.password;
  return errors;
}

export function RegisterForm() {
  const { register, configured } = useAuth();
  const { lang, t } = useLocale();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), lang);
  const home = localePath(lang, "/");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const done = () => {
    router.replace(next);
    router.refresh();
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = {
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
      photoURL: String(form.get("photoURL")).trim(),
      password: String(form.get("password")),
    };
    const found = validate(values, t.auth.invalid);
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await register(values);
      done();
    } catch (err) {
      setError(authErrorMessage(err, t));
      setBusy(false);
    }
  };

  const fieldProps = (id) => ({
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `reg-${id}-error` : undefined,
  });

  return (
    <>
      {!configured && <NotConfigured />}
      <GoogleButton onDone={done} setError={setError} />
      <Divider />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="reg-name" labelText={t.auth.fullName} error={errors.name}>
          <input id="reg-name" name="name" autoComplete="name" className={input} {...fieldProps("name")} />
        </Field>
        <Field id="reg-email" labelText={t.auth.email} error={errors.email}>
          <input id="reg-email" name="email" type="email" autoComplete="email" className={input} {...fieldProps("email")} />
        </Field>
        <Field id="reg-photoURL" labelText={t.auth.photoUrl} error={errors.photoURL}>
          <input
            id="reg-photoURL"
            name="photoURL"
            type="url"
            placeholder="https://"
            className={input}
            {...fieldProps("photoURL")}
          />
        </Field>
        <Field id="reg-password" labelText={t.auth.password} error={errors.password}>
          <PasswordInput id="reg-password" name="password" autoComplete="new-password" invalid={Boolean(errors.password)} />
        </Field>
        {error && (
          <p role="alert" className="rounded-lg bg-accent-soft p-3 text-sm text-accent">
            {error}
          </p>
        )}
        <SubmitButton busy={busy}>{t.auth.createAccountButton}</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {t.auth.haveAccount}{" "}
        <Link href={`/login${next !== home ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-accent hover:underline">
          {t.auth.signIn}
        </Link>
      </p>
    </>
  );
}
