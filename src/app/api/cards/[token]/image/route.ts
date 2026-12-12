import { NextRequest, NextResponse } from "next/server";
import { getShareCardByToken } from "@/lib/storage/data-store";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Server-side fallback & Open Graph vector card image renderer.
 * Ensures share previews and downloads remain functional even if client html-to-image fails.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const card = await getShareCardByToken(token);
  if (!card) {
    return NextResponse.json({ error: "Card not found or expired." }, { status: 404 });
  }

  const p = card.approvedPublicPayload;
  const name = escapeXml(p.showName ? p.displayName : "Cosmic Voyager");
  const bday = escapeXml(p.hideFullBirthday ? "Birthday Hidden" : p.birthdayLabel);
  const badge = escapeXml(p.rarityBadge ?? "BornRare");
  const score = p.rarityScore !== null ? `${p.rarityScore}/100` : "N/A";
  const pct = p.rarityPercentile !== null ? `${p.rarityPercentile.toFixed(1)}th percentile` : "Reference";
  const scope = escapeXml(p.datasetScopeLabel);
  const quote = escapeXml(p.quote);
  const [c1, c2, c3] = p.auraColors;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#080811"/>
      <stop offset="55%" stop-color="#111122"/>
      <stop offset="100%" stop-color="#17172B"/>
    </linearGradient>
    <radialGradient id="aura" cx="80%" cy="28%" r="55%">
      <stop offset="0%" stop-color="${escapeXml(c1)}" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="${escapeXml(c2)}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${escapeXml(c3)}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#aura)"/>
  <rect x="40" y="40" width="1120" height="550" rx="28" fill="none" stroke="#292940" stroke-width="2"/>
  <text x="88" y="106" fill="#22D3EE" font-family="Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="4">BORNRARE IDENTITY CARD</text>
  <text x="88" y="185" fill="#F8FAFC" font-family="Arial, sans-serif" font-size="56" font-weight="700">${name}</text>
  <text x="88" y="235" fill="#94A3B8" font-family="Arial, sans-serif" font-size="26">${bday}${p.showCountry && p.countryName ? " • " + escapeXml(p.countryName) : ""}</text>

  <rect x="88" y="285" width="320" height="150" rx="20" fill="#17172B" stroke="#292940"/>
  <text x="116" y="330" fill="#94A3B8" font-family="Arial, sans-serif" font-size="18">RARITY SCORE</text>
  <text x="116" y="396" fill="#FBBF24" font-family="monospace" font-size="54" font-weight="700">${score}</text>

  <rect x="436" y="285" width="340" height="150" rx="20" fill="#17172B" stroke="#292940"/>
  <text x="464" y="330" fill="#94A3B8" font-family="Arial, sans-serif" font-size="18">RARITY TIER</text>
  <text x="464" y="392" fill="#EC4899" font-family="Arial, sans-serif" font-size="38" font-weight="700">${badge}</text>
  <text x="464" y="422" fill="#94A3B8" font-family="Arial, sans-serif" font-size="16">${pct}</text>

  <rect x="804" y="285" width="308" height="150" rx="20" fill="#17172B" stroke="#292940"/>
  <text x="832" y="330" fill="#94A3B8" font-family="Arial, sans-serif" font-size="18">WEEKDAY &amp; AURA</text>
  <text x="832" y="382" fill="#F8FAFC" font-family="Arial, sans-serif" font-size="28" font-weight="700">${escapeXml(p.weekdayAtBirth)}</text>
  <text x="832" y="418" fill="#22D3EE" font-family="Arial, sans-serif" font-size="20">${escapeXml(p.auraTitle)}</text>

  <text x="88" y="495" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="20">“${quote.slice(0, 95)}${quote.length > 95 ? "..." : ""}”</text>
  <text x="88" y="548" fill="#64748B" font-family="Arial, sans-serif" font-size="16">Scope: ${scope} • bornrare.app</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
