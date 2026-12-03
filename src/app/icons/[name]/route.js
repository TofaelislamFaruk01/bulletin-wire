import { notFound } from "next/navigation";
import { brandIcon } from "@/lib/brand-icon";

// App icons for the web app manifest (installing the site on a phone or computer).
const ICONS = {
  "192.png": { size: 192 },
  "512.png": { size: 512 },
  "maskable-512.png": { size: 512, maskable: true },
};

export function generateStaticParams() {
  return Object.keys(ICONS).map((name) => ({ name }));
}

export async function GET(request, { params }) {
  const { name } = await params;
  const icon = ICONS[name];
  if (!icon) notFound();
  return brandIcon(icon.size, { maskable: icon.maskable });
}
