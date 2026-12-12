import type {
  CalendarBirthdayStat,
  DatasetMetadata,
  RarityBadge,
  RarityEvaluation,
} from "@/types/bornrare";
import { formatCalendarDate, getDaysInMonth } from "@/lib/date-utils";

export interface DailyBirthRow {
  year: number;
  month: number;
  day: number;
  dayOfWeek?: number;
  births: number;
}

export interface CompiledDataset {
  metadata: DatasetMetadata;
  calendarStats: CalendarBirthdayStat[];
  weekdayStats: Array<{ dayOfWeek: number; label: string; totalBirths: number; sharePercent: number }>;
  monthStats: Array<{ month: number; label: string; totalBirths: number; sharePercent: number; dailyAverage: number }>;
  dailyRecords: Record<string, number>;
}

const WEEKDAY_ISO_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function getRarityBadge(score: number): RarityBadge {
  if (score >= 99) return "Legendary";
  if (score >= 90) return "Ultra Rare";
  if (score >= 80) return "Epic";
  if (score >= 60) return "Rare";
  if (score >= 40) return "Uncommon";
  return "Common";
}

/**
 * Computes deterministic, exposure-normalized birthday statistics from daily birth records.
 *
 * Methodology:
 * 1. Aggregate total births and exact calendar exposure count (number of times M/D occurred in dataset).
 * 2. Compute mean births per occurrence: mean(M,D) = birthCount(M,D) / calendarExposure(M,D).
 * 3. Compute normalizedFrequency(%) = mean(M,D) / sum(mean(all eligible M,D)) * 100.
 * 4. Compute rawFrequency(%) = birthCount(M,D) / totalBirths * 100.
 * 5. Sort ascending by normalizedFrequency (lowest = rarest = rank 1). Ties share rank (competition ranking).
 * 6. Rarity percentile = (strictlyMoreCommonCount + 0.5 * otherTiedCount) / (eligibleCount - 1) * 100.
 * 7. Rarity score = Math.round(rarityPercentile), deterministic on 0..100.
 */
export function computeCalendarStatisticsFromDailyRows(
  rows: DailyBirthRow[],
  options: { includeFeb29?: boolean } = {}
): {
  totalBirths: number;
  coverageStart: string;
  coverageEnd: string;
  calendarStats: CalendarBirthdayStat[];
  weekdayStats: CompiledDataset["weekdayStats"];
  monthStats: CompiledDataset["monthStats"];
  dailyRecords: Record<string, number>;
} {
  const includeFeb29 = options.includeFeb29 ?? true;
  if (rows.length === 0) {
    throw new Error("Dataset contains zero valid daily birth records.");
  }

  const dayAgg = new Map<string, { month: number; day: number; birthCount: number; exposure: number }>();
  const weekdayTotals = new Array<number>(7).fill(0);
  const monthTotals = new Array<number>(12).fill(0);
  const monthDays = new Array<number>(12).fill(0);
  const dailyRecords: Record<string, number> = {};

  let totalBirths = 0;
  let minIso = "9999-12-31";
  let maxIso = "0000-01-01";

  for (const row of rows) {
    if (!Number.isInteger(row.year) || !Number.isInteger(row.month) || !Number.isInteger(row.day)) {
      continue;
    }
    if (row.month < 1 || row.month > 12) continue;
    const maxD = getDaysInMonth(row.year, row.month);
    if (row.day < 1 || row.day > maxD) continue;
    if (!Number.isFinite(row.births) || row.births < 0) continue;

    const iso = `${String(row.year).padStart(4, "0")}-${String(row.month).padStart(2, "0")}-${String(row.day).padStart(2, "0")}`;
    if (iso < minIso) minIso = iso;
    if (iso > maxIso) maxIso = iso;

    dailyRecords[iso] = row.births;
    totalBirths += row.births;

    const utcDay = new Date(Date.UTC(row.year, row.month - 1, row.day)).getUTCDay(); // 0=Sun..6=Sat
    const isoWeekdayIndex = utcDay === 0 ? 6 : utcDay - 1; // 0=Mon..6=Sun
    weekdayTotals[isoWeekdayIndex] += row.births;

    monthTotals[row.month - 1] += row.births;
    monthDays[row.month - 1] += 1;

    if (!includeFeb29 && row.month === 2 && row.day === 29) {
      continue;
    }

    const key = `${row.month}-${row.day}`;
    const prev = dayAgg.get(key);
    if (prev) {
      prev.birthCount += row.births;
      prev.exposure += 1;
    } else {
      dayAgg.set(key, {
        month: row.month,
        day: row.day,
        birthCount: row.births,
        exposure: 1,
      });
    }
  }

  const entries = Array.from(dayAgg.values());
  const sumMeans = entries.reduce((acc, item) => acc + item.birthCount / item.exposure, 0);

  if (sumMeans <= 0 || totalBirths <= 0) {
    throw new Error("Dataset total births must be greater than zero.");
  }

  const intermediate = entries.map((item) => {
    const meanPerOccurrence = item.birthCount / item.exposure;
    const normalizedFrequency = (meanPerOccurrence / sumMeans) * 100;
    const rawFrequency = (item.birthCount / totalBirths) * 100;
    return {
      ...item,
      normalizedFrequency,
      rawFrequency,
    };
  });

  // Sort ascending by normalizedFrequency (lowest = rarest)
  intermediate.sort((a, b) => {
    if (Math.abs(a.normalizedFrequency - b.normalizedFrequency) > 1e-12) {
      return a.normalizedFrequency - b.normalizedFrequency;
    }
    return a.month !== b.month ? a.month - b.month : a.day - b.day;
  });

  const eligibleCount = intermediate.length;
  const calendarStats: CalendarBirthdayStat[] = intermediate.map((item, idx) => {
    // Competition ranking with exact floating tolerance
    const tolerance = 1e-10;
    let firstSameIdx = idx;
    while (
      firstSameIdx > 0 &&
      Math.abs(intermediate[firstSameIdx - 1].normalizedFrequency - item.normalizedFrequency) <= tolerance
    ) {
      firstSameIdx--;
    }
    const rarityRank = firstSameIdx + 1;

    let strictlyMoreCommon = 0;
    let otherTied = 0;
    for (let j = 0; j < eligibleCount; j++) {
      if (j === idx) continue;
      const diff = intermediate[j].normalizedFrequency - item.normalizedFrequency;
      if (diff > tolerance) {
        strictlyMoreCommon += 1;
      } else if (Math.abs(diff) <= tolerance) {
        otherTied += 1;
      }
    }

    const rarityPercentile =
      eligibleCount > 1
        ? ((strictlyMoreCommon + 0.5 * otherTied) / (eligibleCount - 1)) * 100
        : 100;

    const clampedPercentile = Math.max(0, Math.min(100, Number(rarityPercentile.toFixed(4))));
    const rarityScore = Math.max(0, Math.min(100, Math.round(clampedPercentile)));

    return {
      month: item.month,
      day: item.day,
      birthCount: item.birthCount,
      calendarExposure: item.exposure,
      normalizedFrequency: Number(item.normalizedFrequency.toFixed(8)),
      rawFrequency: Number(item.rawFrequency.toFixed(8)),
      rarityRank,
      rarityPercentile: clampedPercentile,
      rarityScore,
    };
  });

  const weekdayStats = WEEKDAY_ISO_LABELS.map((label, idx) => ({
    dayOfWeek: idx + 1,
    label,
    totalBirths: weekdayTotals[idx],
    sharePercent: Number(((weekdayTotals[idx] / totalBirths) * 100).toFixed(4)),
  }));

  const monthStats = MONTH_SHORT.map((label, idx) => ({
    month: idx + 1,
    label,
    totalBirths: monthTotals[idx],
    sharePercent: Number(((monthTotals[idx] / totalBirths) * 100).toFixed(4)),
    dailyAverage: monthDays[idx] > 0 ? Math.round(monthTotals[idx] / monthDays[idx]) : 0,
  }));

  return {
    totalBirths,
    coverageStart: minIso,
    coverageEnd: maxIso,
    calendarStats,
    weekdayStats,
    monthStats,
    dailyRecords,
  };
}

export function evaluateBirthdayInDataset(params: {
  dataset: CompiledDataset;
  month: number;
  day: number;
  year?: number;
  isCountrySpecific: boolean;
  isReferenceFallback: boolean;
}): RarityEvaluation {
  const { dataset, month, day, year, isCountrySpecific, isReferenceFallback } = params;
  const stats = dataset.calendarStats;
  const match = stats.find((s) => s.month === month && s.day === day) ?? null;

  if (!match) {
    return {
      available: false,
      reasonIfUnavailable: `No statistical entry found for ${formatCalendarDate(month, day)} in ${dataset.metadata.datasetName}.`,
      dataset: dataset.metadata,
      isCountrySpecific,
      isReferenceFallback,
      scopeLabel: dataset.metadata.geographicScope,
      isObservedExactDate: false,
      calendarStat: null,
      eligibleDayCount: stats.length,
      includesFeb29: stats.some((s) => s.month === 2 && s.day === 29),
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
  }

  const includesFeb29 = stats.some((s) => s.month === 2 && s.day === 29);
  const averageFreq = 100 / stats.length;
  const deltaFromAvg = match.normalizedFrequency - averageFreq;

  // stats is sorted ascending by normalizedFrequency -> [0] is rarest, [length - 1] is most common
  const rarest = stats[0];
  const mostCommon = stats[stats.length - 1];

  let exactDateBirths: RarityEvaluation["exactDateBirths"] = undefined;
  let isObservedExactDate = false;
  if (year !== undefined) {
    const iso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const exactCount = dataset.dailyRecords[iso];
    if (typeof exactCount === "number") {
      isObservedExactDate = true;
      exactDateBirths = {
        count: exactCount,
        observationType: "observed",
        methodologyNote: `Directly observed daily birth count for ${iso} in ${dataset.metadata.sourceOrganization} records.`,
      };
    } else {
      exactDateBirths = {
        count: Math.round(match.birthCount / match.calendarExposure),
        observationType: "unavailable",
        methodologyNote: `Exact daily count for ${iso} is outside the ${dataset.metadata.coverageStart} to ${dataset.metadata.coverageEnd} observed window; calendar-day mean (${Math.round(match.birthCount / match.calendarExposure).toLocaleString("en-US")} births/day during coverage) is provided separately.`,
      };
    }
  }

  const leapDayExplanation =
    month === 2 && day === 29
      ? {
          rawFrequencyPercent: match.rawFrequency,
          exposureAdjustedFrequencyPercent: match.normalizedFrequency,
          explanation:
            `Because February 29 occurred only ${match.calendarExposure} times across this dataset's coverage window, its raw share of all births is ${match.rawFrequency.toFixed(4)}%, while its exposure-adjusted per-occurrence frequency is ${match.normalizedFrequency.toFixed(4)}%. Both figures are shown transparently.`,
        }
      : undefined;

  return {
    available: true,
    dataset: dataset.metadata,
    isCountrySpecific,
    isReferenceFallback,
    scopeLabel: dataset.metadata.geographicScope,
    isObservedExactDate,
    exactDateBirths,
    calendarStat: match,
    eligibleDayCount: stats.length,
    includesFeb29,
    rarityScore: match.rarityScore,
    rarityBadge: getRarityBadge(match.rarityScore),
    rarityPercentile: match.rarityPercentile,
    rarityRank: match.rarityRank,
    normalizedFrequencyPercent: match.normalizedFrequency,
    rawFrequencyPercent: match.rawFrequency,
    averageFrequencyPercent: Number(averageFreq.toFixed(6)),
    deltaFromAveragePercent: Number(deltaFromAvg.toFixed(6)),
    mostCommonBirthday: {
      month: mostCommon.month,
      day: mostCommon.day,
      label: formatCalendarDate(mostCommon.month, mostCommon.day),
      frequencyPercent: mostCommon.normalizedFrequency,
      rank: mostCommon.rarityRank,
    },
    rarestBirthday: {
      month: rarest.month,
      day: rarest.day,
      label: formatCalendarDate(rarest.month, rarest.day),
      frequencyPercent: rarest.normalizedFrequency,
      rank: rarest.rarityRank,
    },
    leapDayExplanation,
  };
}
