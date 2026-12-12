import { z } from "zod";
import { parseAndValidateDob } from "@/lib/date-utils";
import { getCountryByCode } from "@/lib/countries";

export function sanitizeDisplayText(input: string): string {
  // Strip control characters and angle brackets while preserving full Unicode names
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Protects Google Sheets / Excel exports from CSV/spreadsheet formula injection.
 */
export function neutralizeSpreadsheetFormula(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export const AnalyzeRequestSchema = z.object({
  displayName: z
    .string()
    .transform(sanitizeDisplayText)
    .pipe(
      z
        .string()
        .min(1, "Please enter your name or display name.")
        .max(50, "Name cannot exceed 50 characters.")
    ),
  dateOfBirth: z.string().refine((val) => parseAndValidateDob(val).valid, {
    message: "Please enter a valid non-future date of birth.",
  }),
  countryCode: z
    .string()
    .trim()
    .length(2, "Please select a valid 2-letter ISO country code.")
    .transform((s) => s.toUpperCase())
    .refine((code) => Boolean(getCountryByCode(code)), {
      message: "Selected country is not recognized.",
    }),
  storageConsent: z.boolean().default(false),
  optInLeaderboard: z.boolean().default(false),
  leaderboardAnonymous: z.boolean().default(false),
  selectedTheme: z.string().max(50).default("cosmic-purple"),
  referralSource: z.string().max(100).nullable().optional(),
  datasetSlug: z.string().max(100).optional(),
  feb29Preference: z.enum(["feb28", "mar1"]).optional(),
  turnstileToken: z.string().optional(),
});

export const BattleRequestSchema = z.object({
  personA: z.object({
    displayName: z
      .string()
      .transform(sanitizeDisplayText)
      .pipe(z.string().min(1).max(50)),
    dateOfBirth: z.string().refine((val) => parseAndValidateDob(val).valid, {
      message: "Person A has an invalid date of birth.",
    }),
    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((s) => s.toUpperCase())
      .refine((c) => Boolean(getCountryByCode(c))),
  }),
  personB: z.object({
    displayName: z
      .string()
      .transform(sanitizeDisplayText)
      .pipe(z.string().min(1).max(50)),
    dateOfBirth: z.string().refine((val) => parseAndValidateDob(val).valid, {
      message: "Person B has an invalid date of birth.",
    }),
    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((s) => s.toUpperCase())
      .refine((c) => Boolean(getCountryByCode(c))),
  }),
  datasetSlug: z.string().max(100).optional(),
});

export const CreateShareCardSchema = z.object({
  submissionId: z.string().uuid().nullable().optional(),
  theme: z.string().max(50),
  approvedPublicPayload: z.object({
    displayName: z.string().max(50).transform(sanitizeDisplayText),
    showName: z.boolean(),
    countryCode: z.string().max(2).nullable(),
    countryName: z.string().max(100).nullable(),
    countryFlag: z.string().max(16).nullable(),
    showCountry: z.boolean(),
    birthdayLabel: z.string().max(60),
    hideYear: z.boolean(),
    hideFullBirthday: z.boolean(),
    hideAge: z.boolean(),
    ageYears: z.number().int().min(0).max(130).optional(),
    rarityScore: z.number().int().min(0).max(100).nullable(),
    rarityPercentile: z.number().min(0).max(100).nullable(),
    rarityRank: z.number().int().min(1).max(366).nullable().optional(),
    eligibleDays: z.number().int().min(1).max(366).optional(),
    sameDayBirths: z.number().int().min(0).nullable().optional(),
    daysUntilBirthday: z.number().int().min(0).max(366).nullable().optional(),
    birthdayFrequencyPercent: z.number().min(0).max(100).nullable(),
    rarityBadge: z
      .enum(["Common", "Uncommon", "Rare", "Epic", "Ultra Rare", "Legendary"])
      .nullable(),
    weekdayAtBirth: z.string().max(20),
    generation: z.string().max(40),
    zodiacLabel: z.string().max(40).optional(),
    birthstone: z.string().max(60).optional(),
    symbolicTitle: z.string().max(80).optional(),
    quote: z.string().max(300),
    datasetScopeLabel: z.string().max(160),
    auraTitle: z.string().max(60),
    auraColors: z.tuple([z.string(), z.string(), z.string()]),
    theme: z.string().max(50),
    accentColor: z.string().max(30),
    showQrCode: z.boolean(),
    selectedStats: z.array(z.string().max(40)).max(12),
  }),
});

export const FeedbackSchema = z.object({
  category: z.enum([
    "incorrect_statistics",
    "feature_request",
    "bug_report",
    "general",
    "leaderboard_report",
  ]),
  message: z
    .string()
    .transform(sanitizeDisplayText)
    .pipe(z.string().min(5, "Please provide at least 5 characters.").max(2000)),
  optionalEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
});

export const AnalyticsEventSchema = z.object({
  anonymousSessionId: z.string().min(6).max(64),
  eventType: z.enum([
    "page_view",
    "analysis_completed",
    "card_downloaded",
    "share_clicked",
    "battle_completed",
    "explorer_viewed",
  ]),
  countryCode: z.string().length(2).optional().nullable(),
  platform: z.string().max(40).optional().nullable(),
  eventMetadata: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export const DeletionRequestSchema = z.object({
  deletionToken: z.string().min(16, "Please provide your full deletion token.").max(128),
});
