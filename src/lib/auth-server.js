import "server-only";
import { cookies } from "next/headers";
import { adminAuth } from "./firebase/admin";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

/**
 * The signed-in user for API requests: verifies the Firebase ID token (a JWT)
 * sent as "Authorization: Bearer <token>". Returns null if missing or invalid.
 */
export async function userFromRequest(request) {
  const auth = adminAuth();
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!auth || !token) return null;
  try {
    const decoded = await auth.verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email ?? null, role: decoded.role ?? "reader" };
  } catch {
    return null;
  }
}

/**
 * The signed-in user for server-rendered pages: verifies the httpOnly session cookie
 * (also a Firebase-signed JWT), checking that it has not been revoked.
 */
export async function userFromSession() {
  const auth = adminAuth();
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!auth || !cookie) return null;
  try {
    const decoded = await auth.verifySessionCookie(cookie, true);
    return { uid: decoded.uid, email: decoded.email ?? null, name: decoded.name ?? null, role: decoded.role ?? "reader" };
  } catch {
    return null;
  }
}
