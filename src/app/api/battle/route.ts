import { NextRequest, NextResponse } from "next/server";
import { BattleRequestSchema } from "@/lib/validation/schemas";
import { performBirthdayAnalysis } from "@/lib/rarity-engine/analyze";
import { listCustomDatasets, recordAnalyticsEvent } from "@/lib/storage/data-store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`battle:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BattleRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid battle input." },
      { status: 400 }
    );
  }

  const customDatasets = await listCustomDatasets();

  // Compare on the same reference dataset scope so declaring a rarity winner is statistically fair
  const analysisA = performBirthdayAnalysis({
    displayName: parsed.data.personA.displayName,
    dateOfBirth: parsed.data.personA.dateOfBirth,
    countryCode: parsed.data.personA.countryCode,
    datasetSlug: parsed.data.datasetSlug,
    customDatasets,
  });

  const analysisB = performBirthdayAnalysis({
    displayName: parsed.data.personB.displayName,
    dateOfBirth: parsed.data.personB.dateOfBirth,
    countryCode: parsed.data.personB.countryCode,
    datasetSlug: parsed.data.datasetSlug,
    customDatasets,
  });

  const scoreA = analysisA.referenceRarity.rarityScore;
  const scoreB = analysisB.referenceRarity.rarityScore;

  let winner: "A" | "B" | "tie" | "incomparable" = "incomparable";
  let winnerSummary = "Comparable rarity dataset unavailable.";

  if (scoreA !== null && scoreB !== null) {
    const freqA = analysisA.referenceRarity.normalizedFrequencyPercent ?? 0;
    const freqB = analysisB.referenceRarity.normalizedFrequencyPercent ?? 0;

    if (scoreA > scoreB || (scoreA === scoreB && freqA < freqB)) {
      winner = "A";
      winnerSummary = `${analysisA.user.displayName} has the rarer calendar birthday (${scoreA}/100 vs ${scoreB}/100) in ${analysisA.referenceRarity.scopeLabel}.`;
    } else if (scoreB > scoreA || (scoreA === scoreB && freqB < freqA)) {
      winner = "B";
      winnerSummary = `${analysisB.user.displayName} has the rarer calendar birthday (${scoreB}/100 vs ${scoreA}/100) in ${analysisB.referenceRarity.scopeLabel}.`;
    } else {
      winner = "tie";
      winnerSummary = `Both birthdays share the exact same calendar rarity (${scoreA}/100) in ${analysisA.referenceRarity.scopeLabel}.`;
    }
  }

  const birthMsA = Date.UTC(
    analysisA.user.birthYear,
    analysisA.user.birthMonth - 1,
    analysisA.user.birthDay
  );
  const birthMsB = Date.UTC(
    analysisB.user.birthYear,
    analysisB.user.birthMonth - 1,
    analysisB.user.birthDay
  );
  const ageDifferenceDays = Math.abs(Math.round((birthMsA - birthMsB) / 86_400_000));

  // Deterministic symbolic aura compatibility (labeled as entertainment)
  const elemMatch =
    analysisA.identity.westernZodiac.element === analysisB.identity.westernZodiac.element;
  const compatScore =
    62 +
    ((analysisA.user.birthMonth * 7 +
      analysisA.user.birthDay * 3 +
      analysisB.user.birthMonth * 5 +
      analysisB.user.birthDay * 11) %
      34) +
    (elemMatch ? 4 : 0);

  await recordAnalyticsEvent({
    anonymousSessionId: crypto.randomUUID(),
    eventType: "battle_completed",
    countryCode: null,
    platform: null,
    eventMetadata: { winner },
  });

  return NextResponse.json({
    personA: analysisA,
    personB: analysisB,
    comparisonScope: analysisA.referenceRarity.scopeLabel,
    winner,
    winnerSummary,
    ageDifferenceDays,
    ageDifferenceYearsApprox: Number((ageDifferenceDays / 365.2425).toFixed(1)),
    auraCompatibility: {
      score: Math.min(99, compatScore),
      note: "Symbolic entertainment compatibility score based on calendar & zodiac pairings.",
    },
  });
}
