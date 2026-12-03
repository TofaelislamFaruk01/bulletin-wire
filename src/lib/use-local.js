"use client";

import { useSyncExternalStore } from "react";

// Weather and prayer times for the visitor's location, fetched once per page load
// and shared by every widget that shows them (header chip, "today" panel).
const LOADING = { status: "loading", data: null };
let state = LOADING;
let started = false;
const listeners = new Set();

function load() {
  started = true;
  fetch("/api/local")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => (state = { status: "ready", data }))
    .catch(() => (state = { status: "error", data: null }))
    .finally(() => listeners.forEach((l) => l()));
}

function subscribe(listener) {
  listeners.add(listener);
  if (!started) load();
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
