"use client";

import { useSyncExternalStore } from "react";

// Stories this reader opened, newest first. Kept only in this browser (localStorage):
// no account needed, and nothing is sent anywhere.
const KEY = "bw-history";
const LIMIT = 30;
const EMPTY = [];
const listeners = new Set();
let cache = null; // parsed list, shared by every component

function read() {
  if (cache) return cache;
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    cache = Array.isArray(list) ? list : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(list) {
  cache = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {} // private mode or full storage: the list just lives until the tab closes
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  // Another tab changed the list.
  const onStorage = (e) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Adds a story to the top of the list (moving it up if it is already there). */
export function recordRead(article) {
  const entry = {
    id: article.id,
    slug: article.slug,
    title: article.title,
    image: article.image ?? null,
    source: article.source,
    lang: article.lang,
    readAt: new Date().toISOString(),
  };
  write([entry, ...read().filter((s) => s.id !== entry.id)].slice(0, LIMIT));
}

export const removeFromHistory = (id) => write(read().filter((s) => s.id !== id));
export const clearHistory = () => write(EMPTY);

/** The list, or null on the server and during hydration (so the page can show a skeleton). */
export function useReadingHistory() {
  return useSyncExternalStore(subscribe, read, () => null);
}
