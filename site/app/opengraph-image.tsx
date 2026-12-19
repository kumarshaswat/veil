import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Veil: Screenshots that hide your secrets";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(180deg, #dabbe9 0%, #5359bb 35%, #5359bb 65%, #353974 85%, #202129 100%)", color: "#f3f1fb" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 600 }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: "#eceaf7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 32, height: 8, borderRadius: 3, background: "#5359bb" }} />
          </div>
          Veil
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>
          <span>Paste without panic.</span>
          <span style={{ display: "flex", gap: 20 }}>
            Your <span style={{ background: "#000", color: "#000", borderRadius: 8, padding: "0 16px" }}>secrets</span> stay yours.
          </span>
        </div>
        <div style={{ fontSize: 26, color: "#f3f1fb" }}>On-device redaction for API keys, passwords, cards and PII.</div>
      </div>
    ),
    size,
  );
}
