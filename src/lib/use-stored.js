"use client";

import { useCallback, useSyncExternalStore } from "react";

// A value kept in localStorage or sessionStorage, shared by every component that reads it.
// On the server (and during hydration) it is null, so the first render always matches.
const EVENT = "bw-storage";

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function store(kind) {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function useStored(key, kind = "local") {
  const value = useSyncExternalStore(
    subscribe,
    () => store(kind)?.getItem(key) ?? null,
    () => null
  );

  const setValue = useCallback(
    (next) => {
      try {
        if (next == null) store(kind)?.removeItem(key);
        else store(kind)?.setItem(key, String(next));
      } catch {}
      window.dispatchEvent(new Event(EVENT));
    },
    [key, kind]
  );

  return [value, setValue];
}
