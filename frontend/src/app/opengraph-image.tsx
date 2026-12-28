import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Needlecast — Hybrid classical and quantum fraud detection research workspace";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(155deg, #0a1016 0%, #1b1450 55%, #8f37cf 100%)",
          color: "#f3f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: 28, fontWeight: 700 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 6,
              border: "1px solid rgba(243, 245, 247, 0.45)",
              background: "rgba(243, 245, 247, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f3f5f7",
              fontFamily: "monospace",
            }}
          >
            N
          </div>
          <span>Needlecast</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08 }}>
            Give uncertain transactions a second opinion.
          </div>
          <div style={{ fontSize: 24, color: "#d9dfe5", lineHeight: 1.4 }}>
            XGBoost checks every payment. A simulated quantum model checks the close calls.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
