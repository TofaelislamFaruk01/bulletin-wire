import { ImageResponse } from "next/og";
import { BRAND, brandFont } from "@/lib/brand-font";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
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
          borderRadius: 14,
          color: "#fff",
          fontFamily: "Masthead",
          fontSize: 52,
          lineHeight: 1,
          paddingBottom: 6,
        }}
      >
        B
      </div>
    ),
    { ...size, fonts: [{ name: "Masthead", data: await brandFont, weight: 400 }] }
  );
}
