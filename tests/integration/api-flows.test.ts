import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST as analyzePost } from "@/app/api/analyze/route";
import { POST as battlePost } from "@/app/api/battle/route";
import { POST as createCardPost } from "@/app/api/cards/route";
import { GET as getCard, DELETE as deleteCard } from "@/app/api/cards/[token]/route";
import { POST as deletePrivacyPost } from "@/app/api/privacy/delete/route";
import { GET as getHeatmap } from "@/app/api/statistics/heatmap/route";

function jsonReq(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("BornRare API Integration Flows", () => {
  it("analyzes without consent without returning a deletion token", async () => {
    const resp = await analyzePost(
      jsonReq("http://localhost:3000/api/analyze", "POST", {
        displayName: "Taylor",
        dateOfBirth: "1996-02-29",
        countryCode: "CA",
        storageConsent: false,
      })
    );
    expect(resp.status).toBe(200);
    const data = await resp.json();
    expect(data.storedWithConsent).toBe(false);
    expect(data.deletionToken).toBeNull();
    expect(data.primaryRarity.leapDayExplanation).toBeDefined();
  });

  it("protects minors under 13 from identifiable storage even if consent is true", async () => {
    const minorYear = new Date().getFullYear() - 10;
    const resp = await analyzePost(
      jsonReq("http://localhost:3000/api/analyze", "POST", {
        displayName: "YoungUser",
        dateOfBirth: `${minorYear}-05-10`,
        countryCode: "US",
        storageConsent: true,
      })
    );
    expect(resp.status).toBe(200);
    const data = await resp.json();
    expect(data.minorPrivacyProtected).toBe(true);
    expect(data.storedWithConsent).toBe(false);
  });

  it("persists consenting adult submission and deletes it via deletion token", async () => {
    const resp = await analyzePost(
      jsonReq("http://localhost:3000/api/analyze", "POST", {
        displayName: "ConsentTester",
        dateOfBirth: "1994-12-25",
        countryCode: "US",
        storageConsent: true,
      })
    );
    expect(resp.status).toBe(200);
    const data = await resp.json();
    expect(data.storedWithConsent).toBe(true);
    expect(typeof data.deletionToken).toBe("string");

    const delResp = await deletePrivacyPost(
      jsonReq("http://localhost:3000/api/privacy/delete", "POST", {
        deletionToken: data.deletionToken,
      })
    );
    expect(delResp.status).toBe(200);
    const delData = await delResp.json();
    expect(delData.deletedSubmissions).toBeGreaterThanOrEqual(1);
  });

  it("creates, reads, and revokes a public share card", async () => {
    const createResp = await createCardPost(
      jsonReq("http://localhost:3000/api/cards", "POST", {
        theme: "cosmic-purple",
        approvedPublicPayload: {
          displayName: "CardOwner",
          showName: true,
          countryCode: "US",
          countryName: "United States",
          countryFlag: "🇺🇸",
          showCountry: true,
          birthdayLabel: "December 25",
          hideYear: true,
          hideFullBirthday: false,
          hideAge: true,
          rarityScore: 100,
          rarityPercentile: 100,
          birthdayFrequencyPercent: 0.1725,
          rarityBadge: "Legendary",
          weekdayAtBirth: "Sunday",
          generation: "Millennial",
          quote: "Test quote",
          datasetScopeLabel: "United States Reference Population (1994–2014)",
          auraTitle: "Cosmic Explorer",
          auraColors: ["#8B5CF6", "#3B82F6", "#22D3EE"],
          theme: "cosmic-purple",
          accentColor: "#8B5CF6",
          showQrCode: true,
          selectedStats: ["score"],
        },
      })
    );
    expect(createResp.status).toBe(201);
    const created = await createResp.json();

    const getResp = await getCard(
      new NextRequest(`http://localhost:3000/api/cards/${created.shareToken}`),
      { params: Promise.resolve({ token: created.shareToken }) }
    );
    expect(getResp.status).toBe(200);

    const revokeResp = await deleteCard(
      jsonReq(`http://localhost:3000/api/cards/${created.shareToken}`, "DELETE", {
        deletionToken: created.deletionToken,
      }),
      { params: Promise.resolve({ token: created.shareToken }) }
    );
    expect(revokeResp.status).toBe(200);

    const afterRevoke = await getCard(
      new NextRequest(`http://localhost:3000/api/cards/${created.shareToken}`),
      { params: Promise.resolve({ token: created.shareToken }) }
    );
    expect(afterRevoke.status).toBe(404);
  });

  it("computes Birthday Battle and heatmap endpoints accurately", async () => {
    const battleResp = await battlePost(
      jsonReq("http://localhost:3000/api/battle", "POST", {
        personA: { displayName: "A", dateOfBirth: "1998-12-25", countryCode: "US" },
        personB: { displayName: "B", dateOfBirth: "1998-09-09", countryCode: "US" },
      })
    );
    expect(battleResp.status).toBe(200);
    const battle = await battleResp.json();
    expect(battle.winner).toBe("A");

    const heatResp = await getHeatmap(
      new NextRequest("http://localhost:3000/api/statistics/heatmap")
    );
    expect(heatResp.status).toBe(200);
    const heat = await heatResp.json();
    expect(heat.days).toHaveLength(366);
  });
});
