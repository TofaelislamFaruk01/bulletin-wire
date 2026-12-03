import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-server";

// After a browser sign-in, swap the short-lived ID token for an httpOnly session cookie.
export async function POST(request) {
  const auth = adminAuth();
  if (!auth) {
    return Response.json({ error: "Server auth is not configured." }, { status: 503 });
  }

  const { idToken } = await request.json().catch(() => ({}));
  if (!idToken) return Response.json({ error: "Missing idToken." }, { status: 400 });

  try {
    const decoded = await auth.verifyIdToken(idToken);
    // Only accept a token from a sign-in that just happened.
    if (Date.now() / 1000 - decoded.auth_time > 5 * 60) {
      return Response.json({ error: "Please sign in again." }, { status: 401 });
    }
    const session = await auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_SECONDS * 1000 });
    (await cookies()).set(SESSION_COOKIE, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Invalid token." }, { status: 401 });
  }
}

export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
