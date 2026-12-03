"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";
import { getClientAuth, getClientDb, isFirebaseConfigured } from "@/lib/firebase/client";

const AuthContext = createContext(null);

/** A message for a failed sign-in, in the reader's language (t = the dictionary). */
export function authErrorMessage(error, t) {
  const messages = t.auth.errors;
  return messages[error?.code] ?? messages.generic;
}

// What a saved story keeps: enough to list it after it leaves the news feeds.
// firestore.rules accepts exactly these fields.
function bookmarkData(article) {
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

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  // The signed-in reader's saved stories, kept live by Firestore. `uid` says whose they are,
  // so a previous reader's list never shows after switching accounts.
  const [saved, setSaved] = useState({ uid: null, items: [], error: null });
  // Firebase mutates the user object in place, so profile updates need an explicit re-render.
  const [, refreshUser] = useReducer((n) => n + 1, 0);

  useEffect(() => {
    const auth = getClientAuth();
    if (!auth) return;
    // The returned unsubscribe runs when the provider unmounts.
    return onAuthStateChanged(auth, (current) => {
      setUser(current);
      setLoading(false);
    });
  }, []);

  // Saved stories, newest first. Also fires right away for this browser's own changes,
  // so the Save button and the Saved page update before the server answers.
  useEffect(() => {
    const db = getClientDb();
    if (!user || !db) return;
    const uid = user.uid;
    const list = query(collection(db, "users", uid, "bookmarks"), orderBy("savedAt", "desc"));
    return onSnapshot(
      list,
      (snap) => setSaved({ uid, items: snap.docs.map((d) => ({ ...d.data(), id: d.id, savedAt: undefined })), error: null }),
      // Usually: Firestore is not turned on yet, or the rules are not published.
      (error) => {
        console.error("[bookmarks]", error.code, error.message);
        setSaved({ uid, items: [], error: error.code });
      }
    );
  }, [user]);

  const current = user && saved.uid === user.uid ? saved : null;
  const bookmarks = useMemo(() => current?.items ?? [], [current]);
  const bookmarkIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);
  const bookmarksStatus = !user ? "signed-out" : !current ? "loading" : current.error ? "unavailable" : "ready";

  const requireAuth = () => {
    const auth = getClientAuth();
    if (!auth) throw Object.assign(new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local."), {
      code: "not-configured",
    });
    return auth;
  };

  const signIn = async (email, password) => {
    const { user: signedIn } = await signInWithEmailAndPassword(requireAuth(), email, password);
    return signedIn;
  };

  const signInWithGoogle = async () => {
    const { user: signedIn } = await signInWithPopup(requireAuth(), new GoogleAuthProvider());
    return signedIn;
  };

  const register = async ({ name, email, password, photoURL }) => {
    const { user: created } = await createUserWithEmailAndPassword(requireAuth(), email, password);
    await updateProfile(created, { displayName: name, photoURL: photoURL || null });
    refreshUser(); // so the header shows the new name and photo right away
    return created;
  };

  const resetPassword = (email) => sendPasswordResetEmail(requireAuth(), email);

  const logOut = async () => {
    const auth = getClientAuth();
    if (auth) await signOut(auth);
  };

  const bookmarkRef = (id) => {
    const db = getClientDb();
    if (!user || !db) throw new Error("Not signed in");
    return doc(db, "users", user.uid, "bookmarks", String(id));
  };

  /** Saves or un-saves a story. Resolves to true when it is now saved. */
  const toggleBookmark = async (article) => {
    if (bookmarkIds.has(article.id)) {
      await deleteDoc(bookmarkRef(article.id));
      return false;
    }
    await setDoc(bookmarkRef(article.id), bookmarkData(article));
    return true;
  };

  const removeBookmark = (id) => deleteDoc(bookmarkRef(id));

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
