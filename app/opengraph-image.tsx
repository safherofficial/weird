import { ImageResponse } from "next/og";

export const alt = "WEIRD — The Trenches Gazette. The independent voice of the Solana trenches.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "52px 58px",
          backgroundColor: "#0b100b",
          color: "#f0eee3",
          border: "2px solid #48563e",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 20,
            borderBottom: "4px double #526149",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#b6ff65", fontSize: 64, lineHeight: 0.9, fontWeight: 900, letterSpacing: -5 }}>WEIRD</span>
            <span style={{ color: "#aebaa3", fontSize: 13, letterSpacing: 4, marginTop: 7 }}>THE TRENCHES GAZETTE</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", color: "#a6b099", fontSize: 13, letterSpacing: 2, lineHeight: 1.8 }}>
            <span>INDEPENDENT CRYPTO CULTURE</span>
            <span>SOLANA TRENCHES / CT</span>
            <span style={{ color: "#b6ff65" }}>THE PEOPLE'S PRESS</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 55 }}>
          <span style={{ color: "#b6ff65", fontSize: 15, letterSpacing: 4 }}>THE TRENCHES FINALLY HAVE A PRESS</span>
          <span style={{ display: "flex", flexDirection: "column", marginTop: 18, fontSize: 78, lineHeight: 0.96, fontWeight: 900, letterSpacing: -4 }}>
            <span>THE TRENCHES</span>
            <span>HAVE A <span style={{ color: "#b6ff65" }}>VOICE.</span></span>
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 18, borderTop: "1px solid #384334" }}>
          <span style={{ color: "#a6b099", fontSize: 16 }}>THE MARKET IS A JOKE. WE JUST REPORT IT.</span>
          <span style={{ color: "#b6ff65", fontSize: 13, fontWeight: 700 }}>SATIRE / NOT ALPHA / NO PAID CALLS</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
