import crypto from "node:crypto";
import type { BirthdayAnalysisResult, RarityEvaluation } from "@/types/bornrare";
import { getCountryByCode } from "@/lib/countries";
import {
  MONTH_NAMES,
  computeLifeStatsAndMilestones,
  getDayOfYear,
  getGenerationClassification,
  getIsoWeekNumber,
  getSeasonForMonth,
  getWeekdayUTC,
  isLeapYear,
  parseAndValidateDob,
} from "@/lib/date-utils";
import { buildBirthdayIdentity } from "@/lib/identity";
import { evaluateBirthdayInDataset, type CompiledDataset } from "./index";
import { findCountryDataset, getDefaultReferenceDataset, loadDatasetBySlugOrId } from "./datasets";

export interface AnalyzeBirthdayInput {
  displayName: string;
  dateOfBirth: string;
  countryCode: string;
  datasetSlug?: string;
  feb29Preference?: "feb28" | "mar1";
  referralSource?: string | null;
  customDatasets?: CompiledDataset[];
  referenceNow?: Date;
}

export function performBirthdayAnalysis(input: AnalyzeBirthdayInput): BirthdayAnalysisResult {
  const now = input.referenceNow ?? new Date();
  const dobCheck = parseAndValidateDob(input.dateOfBirth, now);
  if (!dobCheck.valid) {
    throw new Error(dobCheck.error);
  }

  const { year, month, day, isoDate } = dobCheck.dob;
  const country = getCountryByCode(input.countryCode);
  if (!country) {
    throw new Error(`Unsupported country code: ${input.countryCode}`);
  }

  const customDatasets = input.customDatasets ?? [];
  const referenceDataset =
    (input.datasetSlug ? loadDatasetBySlugOrId(input.datasetSlug, customDatasets) : null) ??
    getDefaultReferenceDataset(customDatasets);

  const countryDataset = findCountryDataset(country.code, customDatasets);

  const referenceRarity: RarityEvaluation = referenceDataset
    ? evaluateBirthdayInDataset({
        dataset: referenceDataset,
        month,
        day,
        year,
        isCountrySpecific: referenceDataset.metadata.countryCode?.toUpperCase() === country.code,
        isReferenceFallback: referenceDataset.metadata.countryCode?.toUpperCase() !== country.code,
      })
    : {
        available: false,
        reasonIfUnavailable: "No reference birth dataset is currently loaded.",
        dataset: null,
        isCountrySpecific: false,
        isReferenceFallback: false,
        scopeLabel: "Unavailable",
        isObservedExactDate: false,
        calendarStat: null,
        eligibleDayCount: 0,
        includesFeb29: false,
        rarityScore: null,
        rarityBadge: null,
        rarityPercentile: null,
        rarityRank: null,
        normalizedFrequencyPercent: null,
        rawFrequencyPercent: null,
        averageFrequencyPercent: null,
        deltaFromAveragePercent: null,
        mostCommonBirthday: null,
        rarestBirthday: null,
      };

  const countryRarity: RarityEvaluation = countryDataset
    ? evaluateBirthdayInDataset({
        dataset: countryDataset,
        month,
        day,
        year,
        isCountrySpecific: true,
        isReferenceFallback: false,
      })
    : {
        available: false,
        reasonIfUnavailable: `No validated daily birth dataset is currently available for ${country.name} (${country.code}). Showing the ${referenceRarity.scopeLabel} below for transparent comparison.`,
        dataset: null,
        isCountrySpecific: false,
        isReferenceFallback: true,
        scopeLabel: `${country.name} (Dataset unavailable)`,
        isObservedExactDate: false,
        calendarStat: null,
        eligibleDayCount: 0,
        includesFeb29: false,
        rarityScore: null,
        rarityBadge: null,
        rarityPercentile: null,
        rarityRank: null,
        normalizedFrequencyPercent: null,
        rawFrequencyPercent: null,
        averageFrequencyPercent: null,
        deltaFromAveragePercent: null,
        mostCommonBirthday: null,
        rarestBirthday: null,
      };

  const primaryRarity = countryRarity.available ? countryRarity : referenceRarity;

  const weekdayAtBirth = getWeekdayUTC(year, month, day);
  const isWeekendBirth = weekdayAtBirth === "Saturday" || weekdayAtBirth === "Sunday";
  const generationInfo = getGenerationClassification(year);
  const lifeComputation = computeLifeStatsAndMilestones(
    { year, month, day },
    now,
    input.feb29Preference ?? "mar1"
  );

  const identity = buildBirthdayIdentity({
    year,
    month,
    day,
    isWeekendBirth,
    rarityScore: primaryRarity.rarityScore,
  });

  const twinsSameDayMonth = primaryRarity.calendarStat
    ? primaryRarity.calendarStat.birthCount
    : null;

  return {
    analysisId: crypto.randomUUID(),
    submissionId: null,
    deletionToken: null,
    storedWithConsent: false,
    minorPrivacyProtected: lifeComputation.lifeStats.ageYears < 13,
    sheetsSyncStatus: "skipped",
    user: {
      displayName: input.displayName.trim(),
      dateOfBirth: isoDate,
      birthYear: year,
      birthMonth: month,
      birthDay: day,
      countryCode: country.code,
      countryName: country.name,
      countryFlag: country.flag,
      referralSource: input.referralSource ?? null,
    },
    isBirthdayToday: lifeComputation.isBirthdayToday,
    calendarFacts: {
      weekdayAtBirth,
      isWeekendBirth,
      dayOfYear: getDayOfYear(year, month, day),
      isoWeekNumber: getIsoWeekNumber(year, month, day),
      birthMonthName: MONTH_NAMES[month - 1],
      birthSeason: getSeasonForMonth(month, country.hemisphere),
      hemisphereUsed: country.hemisphere,
      isLeapYearOfBirth: isLeapYear(year),
      isFeb29Birth: month === 2 && day === 29,
      generation: generationInfo.label,
      generationRangeNote: generationInfo.note,
      nextBirthdayWeekday: lifeComputation.nextBirthdayWeekday,
    },
    lifeStats: lifeComputation.lifeStats,
    countdown: lifeComputation.countdown,
    milestones: lifeComputation.milestones,
    identity,
    countryRarity,
    referenceRarity,
    primaryRarity,
    birthdayTwins: {
      sameDayMonth: {
        estimatedBirthsInDataset: twinsSameDayMonth,
        datasetScope: primaryRarity.scopeLabel,
        methodologyNote: primaryRarity.available
          ? `Recorded cumulative births on ${MONTH_NAMES[month - 1]} ${day} within ${primaryRarity.dataset?.datasetName} (${primaryRarity.dataset?.coverageStart} to ${primaryRarity.dataset?.coverageEnd}).`
          : "Dataset unavailable for this region.",
        uncertaintyNote:
          "Represents historical births recorded in the reference dataset, not the count of people alive worldwide today.",
      },
      sameExactDate: {
        count: primaryRarity.exactDateBirths?.count ?? null,
        observationType: primaryRarity.exactDateBirths?.observationType ?? "unavailable",
        methodologyNote:
          primaryRarity.exactDateBirths?.methodologyNote ??
          "Exact date birth count is unavailable outside observed dataset years.",
      },
      livingTwinsDisclaimer:
        "BornRare reports observed historical birth counts rather than estimating living global population without a verified country-specific survival table.",
    },
    generatedAt: now.toISOString(),
  };
}
