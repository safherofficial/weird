import { ImageResponse } from "next/og";

export const alt = "WEIRD — The Trenches Gazette. The independent voice of the Solana trenches.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "54px 58px",
          backgroundColor: "#090b09",
          color: "#f0f0e9",
          border: "2px solid #34412f",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 22,
            borderBottom: "1px solid #30382f",
          }}
        >
          <span style={{ color: "#b6ff65", fontSize: 23, fontWeight: 800, letterSpacing: 1 }}>WEIRD</span>
          <span style={{ color: "#899486", fontSize: 13, letterSpacing: 2 }}>THE TRENCHES GAZETTE / INDEPENDENT CRYPTO CULTURE</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 52 }}>
          <span style={{ color: "#b6ff65", fontSize: 15, letterSpacing: 3 }}>THE TRENCHES FINALLY HAVE A PRESS</span>
          <span style={{ display: "flex", flexDirection: "column", marginTop: 18, fontSize: 58, lineHeight: 1.01, fontWeight: 900, letterSpacing: -2.5 }}>
            <span>THE TRENCHES</span>
            <span style={{ color: "#b6ff65" }}>HAVE A VOICE.</span>
            <span> </span>
            <span> </span>
            <span style={{ color: "#b6ff65" }}> </span>
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 18, borderTop: "1px solid #30382f" }}>
          <span style={{ color: "#929d8d", fontSize: 16 }}>THE MARKET IS A JOKE. WE JUST REPORT IT.</span>
          <span style={{ color: "#b6ff65", fontSize: 13, fontWeight: 700 }}>SATIRE / NOT ALPHA / NO PAID CALLS</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
