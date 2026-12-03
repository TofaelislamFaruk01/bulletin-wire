import { ImageResponse } from "next/og";
import { BRAND, brandFont } from "@/lib/brand-font";

/**
 * The square red "B" app icon at any size. `maskable` keeps the letter inside the middle 80%,
 * the safe zone Android may crop app icons to (circle, squircle…).
 */
export async function brandIcon(size, { maskable = false } = {}) {
  const fontSize = Math.round(size * (maskable ? 0.62 : 0.78));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.accent,
          color: "#fff",
          fontFamily: "Masthead",
          fontSize,
          lineHeight: 1,
          // The blackletter B sits high in its box; this centres it visually.
          paddingTop: Math.round(fontSize * 0.16),
        }}
      >
        B
      </div>
    ),
    { width: size, height: size, fonts: [{ name: "Masthead", data: await brandFont, weight: 400 }] }
  );
}
