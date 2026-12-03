import { webManifest } from "@/lib/manifest";

// The English edition as an installable app. Linked from <head> by app/[lang]/layout.js.
export function GET() {
  return webManifest("en");
}
