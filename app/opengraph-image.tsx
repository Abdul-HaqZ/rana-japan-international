import { ImageResponse } from "next/og";

/**
 * Generated social-share image (no external assets, no fake car photo).
 * Clearly labelled as a sample/prototype, like the rest of the site.
 */
export const alt = "Rana Japan International — Japanese cars imported for Uganda. Sample inventory, demo only.";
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
          justifyContent: "space-between",
          background: "#0A0A0C",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#E10600",
              fontSize: 40,
              fontWeight: 900,
              fontStyle: "italic",
            }}
          >
            R
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>Rana Japan</span>
            <span style={{ fontSize: 18, letterSpacing: 6, color: "#A1A1AA" }}>INTERNATIONAL</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 22, letterSpacing: 8, color: "#F87171", fontWeight: 700 }}>
            JAPANESE CARS · IMPORTED FOR UGANDA
          </span>
          <span style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.02 }}>
            Your car from Japan.
          </span>
          <span style={{ fontSize: 30, color: "#D4D4D8" }}>
            Landed-cost calculator · auction grades explained · booking enquiry
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            background: "#E10600",
            padding: "12px 22px",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 3,
          }}
        >
          SAMPLE INVENTORY — DEMO
        </div>
      </div>
    ),
    size,
  );
}
