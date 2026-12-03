"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { isFirebaseConfigured, loadAuth, loadFirestore } from "@/lib/firebase/client";

const AuthContext = createContext(null);

/** A message for a failed sign-in, in the reader's language (t = the dictionary). */
export function authErrorMessage(error, t) {
  const messages = t.auth.errors;
  return messages[error?.code] ?? messages.generic;
}

// What a saved story keeps: enough to list it after it leaves the news feeds.
// firestore.rules accepts exactly these fields.
function bookmarkData(article, serverTimestamp) {
  const text = (value, max) => String(value ?? "").slice(0, max);
  return {
    title: text(article.title, 300),
    slug: text(article.slug, 200),
    summary: text(article.summary, 600),
    image: article.image ? text(article.image, 1000) : null,
    link: text(article.link, 1000),
    source: text(article.source, 100),
    publishedAt: article.publishedAt ?? null,
    lang: article.lang === "bn" ? "bn" : "en",
    savedAt: serverTimestamp(),
  };
}

async function requireAuth() {
  const loaded = await loadAuth();
  if (!loaded) {
    throw Object.assign(new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local."), {
      code: "not-configured",
    });
  }
  return loaded;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  // The signed-in reader's saved stories, kept live by Firestore. `uid` says whose they are,
  // so a previous reader's list never shows after switching accounts.
  const [saved, setSaved] = useState({ uid: null, items: [], error: null });
  // Firebase mutates the user object in place, so profile updates need an explicit re-render.
  const [, refreshUser] = useReducer((n) => n + 1, 0);

  // Firebase Auth is downloaded after the page has rendered, not as part of it.
  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    loadAuth().then((loaded) => {
      if (cancelled || !loaded) return;
      unsubscribe = loaded.sdk.onAuthStateChanged(loaded.auth, (current) => {
        setUser(current);
        setLoading(false);
      });
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Saved stories, newest first. Firestore is downloaded only once someone is signed in.
  // The listener also fires right away for this browser's own changes, so the Save button
  // and the Saved page update before the server answers.
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let unsubscribe = () => {};
    let cancelled = false;
    const fail = (error) => {
      console.error("[bookmarks]", error.code, error.message);
      // Usually: Firestore is not turned on yet, or the rules are not published.
      if (!cancelled) setSaved({ uid, items: [], error: error.code ?? "unavailable" });
    };
    loadFirestore()
      .then((loaded) => {
        if (cancelled || !loaded) return;
        const { db, sdk } = loaded;
        const list = sdk.query(sdk.collection(db, "users", uid, "bookmarks"), sdk.orderBy("savedAt", "desc"));
        unsubscribe = sdk.onSnapshot(
          list,
          (snap) => setSaved({ uid, items: snap.docs.map((d) => ({ ...d.data(), id: d.id, savedAt: undefined })), error: null }),
          fail
        );
      })
      .catch(fail);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [user]);

  const current = user && saved.uid === user.uid ? saved : null;
  const bookmarks = useMemo(() => current?.items ?? [], [current]);
  const bookmarkIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);
  const bookmarksStatus = !user ? "signed-out" : !current ? "loading" : current.error ? "unavailable" : "ready";

  const signIn = async (email, password) => {
    const { auth, sdk } = await requireAuth();
    const { user: signedIn } = await sdk.signInWithEmailAndPassword(auth, email, password);
    return signedIn;
  };

  const signInWithGoogle = async () => {
    const { auth, sdk } = await requireAuth();
    const { user: signedIn } = await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
    return signedIn;
  };

  const register = async ({ name, email, password, photoURL }) => {
    const { auth, sdk } = await requireAuth();
    const { user: created } = await sdk.createUserWithEmailAndPassword(auth, email, password);
    await sdk.updateProfile(created, { displayName: name, photoURL: photoURL || null });
    refreshUser(); // so the header shows the new name and photo right away
    return created;
  };

  const resetPassword = async (email) => {
    const { auth, sdk } = await requireAuth();
    return sdk.sendPasswordResetEmail(auth, email);
  };

  const logOut = async () => {
    const loaded = await loadAuth();
    if (loaded) await loaded.sdk.signOut(loaded.auth);
  };

  const bookmarkRef = async (id) => {
    const loaded = await loadFirestore();
    if (!user || !loaded) throw new Error("Not signed in");
    return { ref: loaded.sdk.doc(loaded.db, "users", user.uid, "bookmarks", String(id)), sdk: loaded.sdk };
  };

  /** Saves or un-saves a story. Resolves to true when it is now saved. */
  const toggleBookmark = async (article) => {
    const { ref, sdk } = await bookmarkRef(article.id);
    if (bookmarkIds.has(article.id)) {
      await sdk.deleteDoc(ref);
      return false;
    }
    await sdk.setDoc(ref, bookmarkData(article, sdk.serverTimestamp));
    return true;
  };

  const removeBookmark = async (id) => {
    const { ref, sdk } = await bookmarkRef(id);
    await sdk.deleteDoc(ref);
  };

  const value = {
    user,
    loading,
    configured: isFirebaseConfigured,
    signIn,
    signInWithGoogle,
    register,
    resetPassword,
    logOut,
    bookmarks,
    bookmarkIds,
    bookmarksStatus,
    bookmarksEnabled: bookmarksStatus !== "unavailable",
    toggleBookmark,
    removeBookmark,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
