import "server-only";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Service account from Firebase Console → Project settings → Service accounts.
// These are secrets: keep them in .env.local / Vercel env vars, never in git.
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

export const isAdminConfigured = Boolean(projectId && clientEmail && privateKey);

function app() {
  if (!isAdminConfigured) return null;
  return getApps().length ? getApp() : initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

export function adminAuth() {
  const a = app();
  return a ? getAuth(a) : null;
}

export function adminDb() {
  const a = app();
  return a ? getFirestore(a) : null;
}
