"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

export default function Error({ reset }) {
  const { t } = useLocale();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <h1 className="font-serif text-2xl font-bold">{t.errors.errorTitle}</h1>
      <p className="mt-2 text-muted">{t.errors.errorMessage}</p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85"
      >
        {t.errors.tryAgain}
      </button>
    </div>
  );
}
