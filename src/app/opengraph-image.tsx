import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#080811",
          backgroundImage:
            "radial-gradient(circle at 85% 18%, rgba(139, 92, 246, 0.34) 0%, transparent 52%), radial-gradient(circle at 18% 85%, rgba(34, 211, 238, 0.25) 0%, transparent 50%)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "#7C3AED",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              B
            </div>
            <span style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "2px" }}>
              BORNRARE
            </span>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(34, 211, 238, 0.45)",
              backgroundColor: "rgba(34, 211, 238, 0.12)",
              color: "#22D3EE",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            www.bornrare.cv
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.08 }}>
            Discover How Rare Your Birthday Is
          </div>
          <div style={{ fontSize: "28px", color: "#94A3B8", lineHeight: 1.4 }}>
            Billions of people. One birthday identity. Check your rarity score, percentile rank,
            birthday aura, and personalized identity pass.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #292940",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          <span>85.7M+ Official Birth Records • Interactive Explorer • Birthday Battle</span>
          <span style={{ color: "#F8FAFC", fontWeight: 600 }}>bornrare.cv</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
