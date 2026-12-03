"use client";

export default function Error({ reset }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <h1 className="font-serif text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted">This page hit a problem while loading. Please try again.</p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper hover:opacity-85"
      >
        Try again
      </button>
    </div>
  );
}
