import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequestSchema } from "@/lib/validation/schemas";
import {
  checkRateLimit,
  generateOpaqueToken,
  getClientIp,
  hashSecretToken,
  verifyTurnstileToken,
} from "@/lib/security";
import { performBirthdayAnalysis } from "@/lib/rarity-engine/analyze";
import {
  createLeaderboardEntry,
  getPlatformSettings,
  listCustomDatasets,
  recordAnalyticsEvent,
  saveConsentingSubmission,
} from "@/lib/storage/data-store";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`analyze:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many analysis requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid form input.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!turnstile.success) {
    return NextResponse.json(
      { error: turnstile.reason ?? "Bot protection check failed." },
      { status: 403 }
    );
  }

  try {
    const customDatasets = await listCustomDatasets();
    const analysis = performBirthdayAnalysis({
      displayName: parsed.data.displayName,
      dateOfBirth: parsed.data.dateOfBirth,
      countryCode: parsed.data.countryCode,
      datasetSlug: parsed.data.datasetSlug,
      feb29Preference: parsed.data.feb29Preference,
      referralSource: parsed.data.referralSource ?? null,
      customDatasets,
    });

    // Age-appropriate privacy guard: do not persist identifiable PII for users under 13
    const canPersistIdentifiable =
      parsed.data.storageConsent && !analysis.minorPrivacyProtected;

    if (canPersistIdentifiable) {
      const submissionId = crypto.randomUUID();
      const deletionToken = generateOpaqueToken(24);
      const deletionTokenHash = hashSecretToken(deletionToken);
      const nowIso = new Date().toISOString();

      const { sheetsSyncStatus } = await saveConsentingSubmission({
        id: submissionId,
        displayName: analysis.user.displayName,
        dateOfBirth: analysis.user.dateOfBirth,
        countryCode: analysis.user.countryCode,
        countryName: analysis.user.countryName,
        ageAtSubmission: analysis.lifeStats.ageYears,
        birthYear: analysis.user.birthYear,
        birthMonth: analysis.user.birthMonth,
        birthDay: analysis.user.birthDay,
        birthWeekday: analysis.calendarFacts.weekdayAtBirth,
        generation: analysis.calendarFacts.generation,
        rarityScore: analysis.primaryRarity.rarityScore,
        rarityPercentile: analysis.primaryRarity.rarityPercentile,
        birthdayFrequency: analysis.primaryRarity.normalizedFrequencyPercent,
        rarityBadge: analysis.primaryRarity.rarityBadge,
        datasetId: analysis.primaryRarity.dataset?.id ?? null,
        datasetScope: analysis.primaryRarity.scopeLabel,
        selectedTheme: parsed.data.selectedTheme,
        referralSource: analysis.user.referralSource,
        storageConsent: true,
        consentVersion: "v1.0",
        consentTimestamp: nowIso,
        shareActionCount: 0,
        deletionTokenHash,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      analysis.submissionId = submissionId;
      analysis.deletionToken = deletionToken;
      analysis.storedWithConsent = true;
      analysis.sheetsSyncStatus = sheetsSyncStatus;

      if (
        parsed.data.optInLeaderboard &&
        analysis.primaryRarity.rarityScore !== null &&
        analysis.primaryRarity.rarityBadge
      ) {
        const settings = await getPlatformSettings();
        await createLeaderboardEntry({
          submissionId,
          publicDisplayName: parsed.data.leaderboardAnonymous
            ? "Anonymous Voyager"
            : analysis.user.displayName,
          publicCountry: analysis.user.countryName,
          countryCode: analysis.user.countryCode,
          birthMonth: analysis.user.birthMonth,
          birthDay: analysis.user.birthDay,
          rarityScore: analysis.primaryRarity.rarityScore,
          rarityBadge: analysis.primaryRarity.rarityBadge,
          moderationStatus: settings.leaderboardAutoApprove ? "approved" : "flagged",
        });
      }
    }

    // Record anonymous aggregate analytics event (no name, no DOB)
    await recordAnalyticsEvent({
      anonymousSessionId: analysis.analysisId,
      eventType: "analysis_completed",
      countryCode: analysis.user.countryCode,
      platform: null,
      eventMetadata: {
        storedWithConsent: analysis.storedWithConsent,
        rarityBadge: analysis.primaryRarity.rarityBadge ?? "Unavailable",
      },
    });

    return NextResponse.json(analysis, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to analyze birthday.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
