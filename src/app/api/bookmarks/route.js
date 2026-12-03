import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { userFromRequest } from "@/lib/auth-server";

// Bookmarks live in Firestore at users/{uid}/bookmarks/{articleId}.
// Every request must carry a valid Firebase ID token (JWT) in the Authorization header.

async function guard(request) {
  const db = adminDb();
  if (!db) return { error: Response.json({ error: "Server auth is not configured." }, { status: 503 }) };
  const user = await userFromRequest(request);
  if (!user) return { error: Response.json({ error: "Please sign in." }, { status: 401 }) };
  return { db, user };
}

const collection = (db, uid) => db.collection("users").doc(uid).collection("bookmarks");

export async function GET(request) {
  const { db, user, error } = await guard(request);
  if (error) return error;
  const snap = await collection(db, user.uid).select().get();
  return Response.json({ ids: snap.docs.map((d) => d.id) });
}

export async function POST(request) {
  const { db, user, error } = await guard(request);
  if (error) return error;

  const body = await request.json().catch(() => null);
  const article = body?.article;
  if (!article?.id || !article?.title || !article?.slug) {
    return Response.json({ error: "Missing article." }, { status: 400 });
  }

  // Store a snapshot, so a bookmark still shows after the story leaves the feeds.
  await collection(db, user.uid)
    .doc(String(article.id))
    .set({
      title: String(article.title).slice(0, 300),
      slug: String(article.slug).slice(0, 200),
      summary: String(article.summary ?? "").slice(0, 600),
      image: article.image ? String(article.image).slice(0, 1000) : null,
      link: String(article.link ?? "").slice(0, 1000),
      source: String(article.source ?? "").slice(0, 100),
      publishedAt: article.publishedAt ?? null,
      lang: article.lang === "bn" ? "bn" : "en",
      savedAt: FieldValue.serverTimestamp(),
    });
  return Response.json({ ok: true });
}

export async function DELETE(request) {
  const { db, user, error } = await guard(request);
  if (error) return error;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Missing id." }, { status: 400 });
  await collection(db, user.uid).doc(id).delete();
  return Response.json({ ok: true });
}
