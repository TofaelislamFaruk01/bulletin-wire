import { webManifest } from "@/lib/manifest";

// The Bangla edition as an installable app: opens at /bn.
export function GET() {
  return webManifest("bn");
}
