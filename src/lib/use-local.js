"use client";

import { useSyncExternalStore } from "react";

// Weather and prayer times for the visitor's location, fetched at most once per page load
// and shared by every widget that shows them (header chip, "today" panel).
const LOADING = { status: "loading", data: null };
// The last good answer is kept in the browser for a while, so the next page or visit shows
// it straight away (no skeleton) and skips the request.
const STORE_KEY = "bw-local";
const FRESH_MS = 30 * 60 * 1000;

let state = LOADING;
let started = false;
const listeners = new Set();

function readStored() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY));
    const age = Date.now() - stored?.savedAt;
    // Prayer times are for one day, so never reuse yesterday's.
    const sameDay = new Date(stored?.savedAt).toDateString() === new Date().toDateString();
    return age >= 0 && age < FRESH_MS && sameDay ? stored.data : null;
  } catch {
    return null;
  }
}

function store(data) {
  // Only complete answers: a failed service should be asked again next time.
  if (!data?.weather || !data?.prayer) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {}
}

function load() {
  started = true;
  const stored = readStored();
  if (stored) {
    state = { status: "ready", data: stored };
    return;
  }
  fetch("/api/local")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      state = { status: "ready", data };
      store(data);
    })
    .catch(() => (state = { status: "error", data: null }))
    .finally(() => listeners.forEach((l) => l()));
}

function subscribe(listener) {
  listeners.add(listener);
  if (!started) {
    load();
    // A stored answer is ready now: tell the subscriber, since its snapshot was taken before.
    if (state !== LOADING) queueMicrotask(listener);
  }
  return () => listeners.delete(listener);
}

/** { status: "loading" | "ready" | "error", data } */
export function useLocalInfo() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => LOADING
  );
}
