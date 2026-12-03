"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Same Firebase project as the old site, so existing accounts keep working.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId);

let app = null;

function clientApp() {
  if (!isFirebaseConfigured || typeof window === "undefined") return null;
  app ??= getApps().length ? getApp() : initializeApp(config);
  return app;
}

/** Firebase Auth, or null when the NEXT_PUBLIC_FIREBASE_* variables are missing. */
export function getClientAuth() {
  const current = clientApp();
  return current ? getAuth(current) : null;
}

/**
 * Firestore, used straight from the browser for saved stories. Safe without a server key:
 * firestore.rules lets each signed-in reader touch only users/{their uid}/bookmarks.
 */
export function getClientDb() {
  const current = clientApp();
  return current ? getFirestore(current) : null;
}
