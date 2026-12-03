import { ImageResponse } from "next/og";
import { BRAND, brandFont } from "@/lib/brand-font";

// The share preview for pages without their own picture (front page, sections, search…).
export const alt = "The Bulletin Wire: latest news from Bangladesh and the world";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.paper,
          color: BRAND.ink,
          borderTop: `24px solid ${BRAND.accent}`,
        }}
      >
        <div style={{ display: "flex", width: 980, height: 4, background: BRAND.ink, marginBottom: 48 }} />
        <div style={{ fontFamily: "Masthead", fontSize: 132, lineHeight: 1 }}>The Bulletin Wire</div>
        <div style={{ display: "flex", width: 980, height: 4, background: BRAND.ink, marginTop: 48 }} />
        <div style={{ marginTop: 40, fontSize: 34, color: "#5e5a52", fontStyle: "italic" }}>
          Latest news from Bangladesh and the world
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Masthead", data: await brandFont, weight: 400 }] }
  );
}
