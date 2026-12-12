import React from "react";
import { CARD_THEMES } from "@/lib/card-generator/themes";
import type { CardThemeId, PublicCardPayload } from "@/types/bornrare";

export function renderOgCardElement(p: PublicCardPayload): React.ReactElement {
  const theme = CARD_THEMES[p.theme as CardThemeId] ?? CARD_THEMES["cosmic-purple"];
  const accent = p.accentColor || theme.accentDefault;
  const name = p.showName ? p.displayName : "Cosmic Voyager";
  const bday = p.hideFullBirthday ? "Birthday Private" : p.birthdayLabel;
  const location = p.showCountry && p.countryName ? ` • ${p.countryName}` : "";
  const badge = p.rarityBadge ?? "BornRare";
  const score = p.rarityScore !== null ? `${p.rarityScore}` : "—";
  const pct =
    p.rarityPercentile !== null ? `${p.rarityPercentile.toFixed(1)}th percentile` : "Reference";
  const rankLine =
    typeof p.rarityRank === "number"
      ? `Rank #${p.rarityRank} / ${p.eligibleDays ?? 366}`
      : p.generation;
  const [c1, c2] = p.auraColors;
  const bg = theme.isDark ? "#0B0A1A" : "#F8FAFC";
  const panelBg = theme.isDark ? "#151528" : "#FFFFFF";
  const borderCol = theme.isDark ? "#2A2A44" : "#CBD5E1";

  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px 56px",
        backgroundColor: bg,
        backgroundImage: `radial-gradient(circle at 85% 15%, ${c1}44 0%, transparent 50%), radial-gradient(circle at 15% 90%, ${c2}33 0%, transparent 50%)`,
        color: theme.textPrimary,
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "22px",
            }}
          >
            B
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "2px" }}>
              BORNRARE
            </span>
            <span style={{ fontSize: "14px", color: theme.textMuted }}>
              {p.symbolicTitle || "Birthday Identity Pass"}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 22px",
            borderRadius: "999px",
            border: `2px solid ${accent}`,
            backgroundColor: `${accent}22`,
            fontSize: "20px",
            fontWeight: 700,
          }}
        >
          {badge}
        </div>
      </div>

      {/* Hero Strip */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "28px 34px",
          borderRadius: "24px",
          backgroundColor: panelBg,
          border: `1px solid ${borderCol}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <span style={{ fontSize: "52px", fontWeight: 700 }}>{name}</span>
          <span style={{ fontSize: "24px", color: theme.textMuted }}>
            {bday}
            {location}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "160px",
            height: "128px",
            borderRadius: "20px",
            border: `2px solid ${accent}`,
            backgroundColor: `${accent}18`,
          }}
        >
          <span style={{ fontSize: "52px", fontWeight: 700, color: accent, lineHeight: 1 }}>
            {score}
          </span>
          <span style={{ fontSize: "14px", color: theme.textMuted, marginTop: "6px" }}>
            RARITY / 100
          </span>
        </div>
      </div>

      {/* Stat Row */}
      <div style={{ display: "flex", gap: "20px" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "20px 24px",
            borderRadius: "18px",
            backgroundColor: panelBg,
            border: `1px solid ${borderCol}`,
          }}
        >
          <span style={{ fontSize: "13px", color: theme.textMuted }}>CALENDAR RANK</span>
          <span style={{ fontSize: "26px", fontWeight: 700, marginTop: "8px" }}>{rankLine}</span>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "20px 24px",
            borderRadius: "18px",
            backgroundColor: panelBg,
            border: `1px solid ${borderCol}`,
          }}
        >
          <span style={{ fontSize: "13px", color: theme.textMuted }}>PERCENTILE</span>
          <span style={{ fontSize: "26px", fontWeight: 700, marginTop: "8px" }}>{pct}</span>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "20px 24px",
            borderRadius: "18px",
            backgroundColor: panelBg,
            border: `1px solid ${borderCol}`,
          }}
        >
          <span style={{ fontSize: "13px", color: theme.textMuted }}>WEEKDAY &amp; AURA</span>
          <span style={{ fontSize: "24px", fontWeight: 700, marginTop: "8px" }}>
            {p.weekdayAtBirth} • {p.auraTitle}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "18px", color: theme.textMuted }}>
          Think your birthday is rarer? Check at bornrare.cv
        </span>
        <span style={{ fontSize: "16px", color: accent, fontWeight: 700 }}>
          {p.datasetScopeLabel}
        </span>
      </div>
    </div>
  );
}
