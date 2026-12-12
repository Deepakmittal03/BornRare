import React from "react";

/**
 * Shared 1200x630 cosmic cover thumbnail rendered for BornRare Open Graph & X Cards.
 */
export function renderHomeCoverGraphic(): React.ReactElement {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "52px 60px",
        backgroundColor: "#070712",
        backgroundImage:
          "radial-gradient(circle at 82% 22%, rgba(139, 92, 246, 0.42) 0%, transparent 48%), radial-gradient(circle at 20% 85%, rgba(34, 211, 238, 0.28) 0%, transparent 45%), radial-gradient(circle at 55% 55%, rgba(236, 72, 153, 0.16) 0%, transparent 55%)",
        color: "#F8FAFC",
        fontFamily: "sans-serif",
      }}
    >
      {/* Decorative Orbital Ring */}
      <div
        style={{
          position: "absolute",
          right: "-90px",
          top: "-110px",
          width: "660px",
          height: "660px",
          borderRadius: "9999px",
          border: "1px solid rgba(139, 92, 246, 0.24)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "-20px",
          top: "-40px",
          width: "520px",
          height: "520px",
          borderRadius: "9999px",
          border: "1px solid rgba(34, 211, 238, 0.2)",
          display: "flex",
        }}
      />

      {/* Star Dots */}
      <div
        style={{
          position: "absolute",
          left: "520px",
          top: "78px",
          width: "6px",
          height: "6px",
          borderRadius: "999px",
          backgroundColor: "#22D3EE",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "640px",
          bottom: "92px",
          width: "8px",
          height: "8px",
          borderRadius: "999px",
          backgroundColor: "#FBBF24",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "80px",
          bottom: "56px",
          width: "5px",
          height: "5px",
          borderRadius: "999px",
          backgroundColor: "#EC4899",
          display: "flex",
        }}
      />

      {/* Left Column: Brand + Headline + Stat Pills */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "610px",
          height: "510px",
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              backgroundImage: "linear-gradient(135deg, #8B5CF6, #3B82F6)",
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
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "2px" }}>
              BORNRARE
            </span>
            <span style={{ fontSize: "14px", color: "#22D3EE", fontWeight: 600 }}>
              www.bornrare.cv
            </span>
          </div>
        </div>

        {/* Center Copy */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              padding: "6px 14px",
              borderRadius: "999px",
              border: "1px solid rgba(139, 92, 246, 0.5)",
              backgroundColor: "rgba(139, 92, 246, 0.16)",
              color: "#DDD6FE",
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "1px",
            }}
          >
            BILLIONS OF PEOPLE • ONE BIRTHDAY IDENTITY
          </div>

          <div
            style={{
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-1px",
              color: "#FFFFFF",
            }}
          >
            How Rare Is Your Birthday?
          </div>

          <div style={{ fontSize: "24px", color: "#94A3B8", lineHeight: 1.4 }}>
            Discover your birthday rarity rank, percentile, aura &amp; collectible digital
            identity card.
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: "12px",
              border: "1px solid #292944",
              backgroundColor: "rgba(17, 17, 36, 0.9)",
              fontSize: "16px",
              fontWeight: 600,
              color: "#E2E8F0",
            }}
          >
            85.7M+ Birth Records
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: "12px",
              border: "1px solid #292944",
              backgroundColor: "rgba(17, 17, 36, 0.9)",
              fontSize: "16px",
              fontWeight: 600,
              color: "#22D3EE",
            }}
          >
            366 Calendar Ranks
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              borderRadius: "12px",
              border: "1px solid #292944",
              backgroundColor: "rgba(17, 17, 36, 0.9)",
              fontSize: "16px",
              fontWeight: 600,
              color: "#FBBF24",
            }}
          >
            8 Card Themes
          </div>
        </div>
      </div>

      {/* Right Column: Glowing Digital Identity Pass Preview */}
      <div
        style={{
          width: "418px",
          height: "506px",
          borderRadius: "28px",
          padding: "2px",
          backgroundImage: "linear-gradient(145deg, #8B5CF6, #22D3EE, #EC4899)",
          display: "flex",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "26px",
            backgroundColor: "#111124",
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.28) 0%, transparent 55%), radial-gradient(circle at 20% 88%, rgba(34, 211, 238, 0.18) 0%, transparent 50%)",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Card Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "2px",
                color: "#94A3B8",
              }}
            >
              BIRTHDAY IDENTITY
            </span>
            <div
              style={{
                display: "flex",
                padding: "6px 14px",
                borderRadius: "999px",
                backgroundColor: "rgba(251, 191, 36, 0.16)",
                border: "1px solid rgba(251, 191, 36, 0.55)",
                color: "#FBBF24",
                fontSize: "13px",
                fontWeight: 700,
              }}
            >
              ULTRA RARE
            </div>
          </div>

          {/* Center Score Orb */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              padding: "18px 0",
            }}
          >
            <div
              style={{
                width: "168px",
                height: "168px",
                borderRadius: "9999px",
                border: "6px solid #8B5CF6",
                backgroundImage:
                  "radial-gradient(circle, rgba(139,92,246,0.34) 0%, rgba(17,17,36,0.95) 72%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1, color: "#FFFFFF" }}>
                94
              </span>
              <span style={{ fontSize: "13px", color: "#22D3EE", fontWeight: 600 }}>
                RARITY SCORE
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <span style={{ fontSize: "24px", fontWeight: 700, color: "#F8FAFC" }}>
                Cosmic Voyager
              </span>
              <span style={{ fontSize: "15px", color: "#94A3B8" }}>
                Rank #22 / 366 • Top 6%
              </span>
            </div>
          </div>

          {/* Card Footer Aura & Domain */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              borderTop: "1px solid #272742",
              paddingTop: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "999px",
                    backgroundColor: "#8B5CF6",
                    display: "flex",
                  }}
                />
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "999px",
                    backgroundColor: "#3B82F6",
                    display: "flex",
                  }}
                />
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "999px",
                    backgroundColor: "#22D3EE",
                    display: "flex",
                  }}
                />
                <span style={{ fontSize: "14px", color: "#E2E8F0", fontWeight: 600 }}>
                  Cosmic Explorer
                </span>
              </div>
              <span style={{ fontSize: "13px", color: "#22D3EE", fontWeight: 700 }}>
                bornrare.cv
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
