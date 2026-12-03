"use client";

import { createContext, useCallback, useContext, useEffect, useReducer, useState } from "react";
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
import { getClientAuth, isFirebaseConfigured } from "@/lib/firebase/client";

const AuthContext = createContext(null);

const FRIENDLY_ERRORS = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/user-not-found": "No account found with this email.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Password is too weak.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/popup-closed-by-user": "Sign-in popup was closed.",
  "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase.",
  "auth/network-request-failed": "Network error. Check your connection.",
};

export function authErrorMessage(error) {
  return FRIENDLY_ERRORS[error?.code] ?? error?.message ?? "Something went wrong.";
}

// Exchange the fresh ID token for an httpOnly session cookie, used by server-rendered pages.
async function startServerSession(user) {
  try {
    const idToken = await user.getIdToken(true);
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  } catch {
    // The site still works without it; only server-protected pages need the cookie.
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [bookmarkIds, setBookmarkIds] = useState(() => new Set());
  const [bookmarksEnabled, setBookmarksEnabled] = useState(true);
  // Firebase mutates the user object in place, so profile updates need an explicit re-render.
  const [, refreshUser] = useReducer((n) => n + 1, 0);

  useEffect(() => {
    const auth = getClientAuth();
    if (!auth) return;
    // The returned unsubscribe runs when the provider unmounts.
    return onAuthStateChanged(auth, (current) => {
      setUser(current);
      setLoading(false);
      if (!current) setBookmarkIds(new Set());
    });
  }, []);

  /** fetch() with "Authorization: Bearer <Firebase ID token>". */
  const authFetch = useCallback(
    async (url, options = {}) => {
      if (!user) throw new Error("Not signed in");
      const token = await user.getIdToken();
      return fetch(url, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
    },
    [user]
  );

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    authFetch("/api/bookmarks")
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 503) return setBookmarksEnabled(false);
        if (res.ok) setBookmarkIds(new Set((await res.json()).ids));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, authFetch]);

  const requireAuth = () => {
    const auth = getClientAuth();
    if (!auth) throw new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local.");
    return auth;
  };

  const signIn = async (email, password) => {
    const { user: signedIn } = await signInWithEmailAndPassword(requireAuth(), email, password);
    await startServerSession(signedIn);
    return signedIn;
  };

  const signInWithGoogle = async () => {
    const { user: signedIn } = await signInWithPopup(requireAuth(), new GoogleAuthProvider());
    await startServerSession(signedIn);
    return signedIn;
  };

  const register = async ({ name, email, password, photoURL }) => {
    const { user: created } = await createUserWithEmailAndPassword(requireAuth(), email, password);
    await updateProfile(created, { displayName: name, photoURL: photoURL || null });
    refreshUser(); // so the header shows the new name and photo right away
    await startServerSession(created);
    return created;
  };

  const resetPassword = (email) => sendPasswordResetEmail(requireAuth(), email);

  const logOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    const auth = getClientAuth();
    if (auth) await signOut(auth);
  };

  const toggleBookmark = async (article) => {
    const saved = bookmarkIds.has(article.id);
    const next = new Set(bookmarkIds);
    if (saved) next.delete(article.id);
    else next.add(article.id);
    setBookmarkIds(next); // optimistic

    const res = saved
      ? await authFetch(`/api/bookmarks?id=${encodeURIComponent(article.id)}`, { method: "DELETE" })
      : await authFetch("/api/bookmarks", { method: "POST", body: JSON.stringify({ article }) });

    if (!res.ok) {
      setBookmarkIds(bookmarkIds); // roll back
      if (res.status === 503) setBookmarksEnabled(false);
      throw new Error((await res.json().catch(() => ({}))).error ?? "Could not update bookmark.");
    }
    return !saved;
  };

  const removeBookmark = async (id) => {
    const res = await authFetch(`/api/bookmarks?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Could not remove bookmark.");
    setBookmarkIds((ids) => {
      const next = new Set(ids);
      next.delete(id);
      return next;
    });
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
    authFetch,
    bookmarkIds,
    bookmarksEnabled,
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
