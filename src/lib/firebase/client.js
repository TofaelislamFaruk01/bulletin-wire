"use client";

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

// The Firebase SDK is large (about 170 KB gzipped), and most readers never sign in, so it is
// not in the page bundle: each part is downloaded the first time it is needed.
let appPromise = null;
let authPromise = null;
let firestorePromise = null;

function loadApp() {
  appPromise ??= import("firebase/app").then(({ getApp, getApps, initializeApp }) =>
    getApps().length ? getApp() : initializeApp(config)
  );
  return appPromise;
}

const available = () => isFirebaseConfigured && typeof window !== "undefined";

/** { auth, sdk }: Firebase Auth and the firebase/auth module, or null without NEXT_PUBLIC_FIREBASE_*. */
export function loadAuth() {
  if (!available()) return Promise.resolve(null);
  authPromise ??= Promise.all([loadApp(), import("firebase/auth")]).then(([app, sdk]) => ({ auth: sdk.getAuth(app), sdk }));
  return authPromise;
}

/**
 * { db, sdk }: Firestore and the firebase/firestore module, used straight from the browser for
 * saved stories. Loaded only for signed-in readers. Safe without a server key: firestore.rules
 * lets each signed-in reader touch only users/{their uid}/bookmarks.
 */
export function loadFirestore() {
  if (!available()) return Promise.resolve(null);
  firestorePromise ??= Promise.all([loadApp(), import("firebase/firestore")]).then(([app, sdk]) => ({
    db: sdk.getFirestore(app),
    sdk,
  }));
  return firestorePromise;
}
