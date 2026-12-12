export type RarityBadge =
  | "Common"
  | "Uncommon"
  | "Rare"
  | "Epic"
  | "Ultra Rare"
  | "Legendary";

export type CardThemeId =
  | "cosmic-purple"
  | "luxury-gold"
  | "minimal-white"
  | "cyberpunk-neon"
  | "aurora-gradient"
  | "ocean-blue"
  | "retro-vintage"
  | "holographic"
  | "birthday-special";

export type ExportDimensionPreset =
  | "instagram-story"
  | "instagram-square"
  | "instagram-portrait"
  | "linkedin"
  | "x-post"
  | "universal";

export interface DatasetMetadata {
  id: string;
  slug: string;
  datasetName: string;
  sourceOrganization: string;
  sourceUrl: string;
  countryCode: string | null;
  geographicScope: string;
  coverageStart: string;
  coverageEnd: string;
  totalBirths: number;
  granularity: "daily" | "calendar_day" | "monthly";
  datasetVersion: string;
  methodology: string;
  license: string;
  limitations: string;
  isDefaultReference: boolean;
}

export interface CalendarBirthdayStat {
  month: number;
  day: number;
  birthCount: number;
  calendarExposure: number;
  normalizedFrequency: number;
  rawFrequency: number;
  rarityRank: number;
  rarityPercentile: number;
  rarityScore: number;
}

export interface AuraProfile {
  title: string;
  colors: [string, string, string];
  description: string;
  element: string;
  entertainmentNotice: string;
}

export interface LifeMilestone {
  id: string;
  label: string;
  targetDate: string;
  isPast: boolean;
  daysUntil: number;
  isApproximate: boolean;
}

export interface BirthdayIdentityProfile {
  westernZodiac: {
    sign: string;
    symbol: string;
    element: string;
    dateRange: string;
  };
  chineseZodiac: {
    animal: string;
    element: string;
    yinYang: "Yin" | "Yang";
    lunarYearNote: string;
  };
  birthstone: string;
  birthFlower: string;
  birthColor: { name: string; hex: string };
  aura: AuraProfile;
  symbolicTitle: string;
  quote: string;
  badges: Array<{ id: string; title: string; description: string }>;
  entertainmentDisclaimer: string;
}

export interface RarityEvaluation {
  available: boolean;
  reasonIfUnavailable?: string;
  dataset: DatasetMetadata | null;
  isCountrySpecific: boolean;
  isReferenceFallback: boolean;
  scopeLabel: string;
  isObservedExactDate: boolean;
  exactDateBirths?: {
    count: number;
    observationType: "observed" | "modeled" | "unavailable";
    methodologyNote: string;
  };
  calendarStat: CalendarBirthdayStat | null;
  eligibleDayCount: number;
  includesFeb29: boolean;
  rarityScore: number | null;
  rarityBadge: RarityBadge | null;
  rarityPercentile: number | null;
  rarityRank: number | null;
  normalizedFrequencyPercent: number | null;
  rawFrequencyPercent: number | null;
  averageFrequencyPercent: number | null;
  deltaFromAveragePercent: number | null;
  mostCommonBirthday: {
    month: number;
    day: number;
    label: string;
    frequencyPercent: number;
    rank: number;
  } | null;
  rarestBirthday: {
    month: number;
    day: number;
    label: string;
    frequencyPercent: number;
    rank: number;
  } | null;
  leapDayExplanation?: {
    rawFrequencyPercent: number;
    exposureAdjustedFrequencyPercent: number;
    explanation: string;
  };
}

export interface BirthdayAnalysisResult {
  analysisId: string;
  submissionId: string | null;
  deletionToken: string | null;
  storedWithConsent: boolean;
  minorPrivacyProtected: boolean;
  sheetsSyncStatus: "skipped" | "queued" | "synced" | "failed" | "unconfigured";
  user: {
    displayName: string;
    dateOfBirth: string;
    birthYear: number;
    birthMonth: number;
    birthDay: number;
    countryCode: string;
    countryName: string;
    countryFlag: string;
    referralSource: string | null;
  };
  isBirthdayToday: boolean;
  calendarFacts: {
    weekdayAtBirth: string;
    isWeekendBirth: boolean;
    dayOfYear: number;
    isoWeekNumber: number;
    birthMonthName: string;
    birthSeason: string;
    hemisphereUsed: "Northern" | "Southern" | "Equatorial";
    isLeapYearOfBirth: boolean;
    isFeb29Birth: boolean;
    generation: string;
    generationRangeNote: string;
    nextBirthdayWeekday: string;
  };
  lifeStats: {
    ageYears: number;
    monthsSinceBirth: number;
    weeksSinceBirth: number;
    daysSinceBirth: number;
    approxHoursSinceBirth: number;
    approxMinutesSinceBirth: number;
    approxSecondsSinceBirth: number;
    birthdaysCelebrated: number;
    leapDaysExperienced: number;
    approximateNote: string;
  };
  countdown: {
    nextBirthdayIso: string;
    nextBirthdayLabel: string;
    ageOnNextBirthday: number;
    daysUntil: number;
    nextMilestoneAge: number;
    nextMilestoneYearsUntil: number;
    feb29PreferenceSupported: boolean;
  };
  milestones: LifeMilestone[];
  identity: BirthdayIdentityProfile;
  countryRarity: RarityEvaluation;
  referenceRarity: RarityEvaluation;
  primaryRarity: RarityEvaluation;
  birthdayTwins: {
    sameDayMonth: {
      estimatedBirthsInDataset: number | null;
      datasetScope: string;
      methodologyNote: string;
      uncertaintyNote: string;
    };
    sameExactDate: {
      count: number | null;
      observationType: "observed" | "modeled" | "unavailable";
      methodologyNote: string;
    };
    livingTwinsDisclaimer: string;
  };
  generatedAt: string;
}

export interface PublicCardPayload {
  displayName: string;
  showName: boolean;
  countryCode: string | null;
  countryName: string | null;
  countryFlag: string | null;
  showCountry: boolean;
  birthdayLabel: string;
  hideYear: boolean;
  hideFullBirthday: boolean;
  hideAge: boolean;
  ageYears?: number;
  rarityScore: number | null;
  rarityPercentile: number | null;
  rarityRank?: number | null;
  eligibleDays?: number;
  sameDayBirths?: number | null;
  daysUntilBirthday?: number | null;
  birthdayFrequencyPercent: number | null;
  rarityBadge: RarityBadge | null;
  weekdayAtBirth: string;
  generation: string;
  zodiacLabel?: string;
  birthstone?: string;
  symbolicTitle?: string;
  quote: string;
  datasetScopeLabel: string;
  auraTitle: string;
  auraColors: [string, string, string];
  theme: CardThemeId;
  accentColor: string;
  showQrCode: boolean;
  selectedStats: string[];
}
