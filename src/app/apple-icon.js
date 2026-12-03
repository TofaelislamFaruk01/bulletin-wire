import { ImageResponse } from "next/og";
import { BRAND, brandFont } from "@/lib/brand-font";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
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
          fontSize: 140,
          lineHeight: 1,
          paddingBottom: 14,
        }}
      >
        B
      </div>
    ),
    { ...size, fonts: [{ name: "Masthead", data: await brandFont, weight: 400 }] }
  );
}
