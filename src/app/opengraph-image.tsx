import { ImageResponse } from "next/og";

export const alt = "CUZINA — L'électroménager autrement";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#142D26", color: "#F5F1E8", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, letterSpacing: 14, fontWeight: 600 }}>
          <svg width="52" height="60" viewBox="0 0 26 30">
            <path d="M2.5 29V13.2a10.5 10.5 0 0 1 21 0V29" fill="none" stroke="#F5F1E8" strokeWidth="1.7" />
            <path d="M8.2 29v-9.6a4.8 4.8 0 0 1 9.6 0V29" fill="none" stroke="#C49A6C" strokeWidth="1.7" />
          </svg>
          CUZINA
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -4 }}>Votre maison.</div>
          <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -4, color: "#C49A6C" }}>Autrement.</div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.7 }}>L&apos;électroménager autrement · Maroc</div>
      </div>
    ),
    size,
  );
}
