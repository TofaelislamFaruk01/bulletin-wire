import { notFound } from "next/navigation";

// One sample path to prerender; every other unknown address renders on request.
export function generateStaticParams() {
  return [{ rest: ["not-found"] }];
}

// Any address that isn't a page gets the site's 404, inside the normal layout and language.
export default async function CatchAll({ params }) {
  await params;
  notFound();
}
