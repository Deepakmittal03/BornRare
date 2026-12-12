import { describe, expect, it } from "vitest";
import {
  calculateAgeYears,
  computeLifeStatsAndMilestones,
  getGenerationClassification,
  getWeekdayUTC,
  isLeapYear,
  parseAndValidateDob,
} from "@/lib/date-utils";
import { generateDeterministicAura, getChineseZodiac } from "@/lib/identity";
import {
  computeCalendarStatisticsFromDailyRows,
  getRarityBadge,
} from "@/lib/rarity-engine";
import { performBirthdayAnalysis } from "@/lib/rarity-engine/analyze";
import { neutralizeSpreadsheetFormula } from "@/lib/validation/schemas";

describe("Date Validation & Leap Year Calculations", () => {
  const refNow = new Date("2026-12-05T12:00:00Z");

  it("validates leap years accurately including century exceptions", () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2025)).toBe(false);
  });

  it("rejects impossible dates and non-leap Feb 29", () => {
    expect(parseAndValidateDob("2025-02-29", refNow).valid).toBe(false);
    expect(parseAndValidateDob("2024-02-29", refNow).valid).toBe(true);
    expect(parseAndValidateDob("2024-04-31", refNow).valid).toBe(false);
  });

  it("rejects future dates", () => {
    expect(parseAndValidateDob("2027-01-01", refNow).valid).toBe(false);
  });

  it("computes weekday, age, generation, and milestones accurately", () => {
    expect(getWeekdayUTC(2000, 1, 1)).toBe("Saturday");
    expect(calculateAgeYears({ year: 2000, month: 1, day: 1 }, refNow)).toBe(26);
    expect(getGenerationClassification(1998).label).toBe("Generation Z");
    const stats = computeLifeStatsAndMilestones({ year: 2000, month: 2, day: 29 }, refNow, "feb28");
    expect(stats.lifeStats.leapDaysExperienced).toBe(7); // 2000, 04, 08, 12, 16, 20, 24
    expect(stats.countdown.nextBirthdayIso).toBe("2027-02-28");
    expect(stats.milestones.some((m) => m.id === "seconds-1b")).toBe(true);
  });
});

describe("Identity, Chinese New Year Boundaries & Formula Protection", () => {
  it("handles Chinese New Year boundaries accurately", () => {
    // 2000 CNY was Feb 5, 2000
    expect(getChineseZodiac(2000, 2, 4).animal).toBe("Rabbit");
    expect(getChineseZodiac(2000, 2, 5).animal).toBe("Dragon");
  });

  it("generates deterministic birthday auras", () => {
    const a1 = generateDeterministicAura(1995, 7, 14);
    const a2 = generateDeterministicAura(1995, 7, 14);
    expect(a1).toEqual(a2);
    expect(a1.colors).toHaveLength(3);
  });

  it("neutralizes spreadsheet formula injection characters", () => {
    expect(neutralizeSpreadsheetFormula("=CMD()")).toBe("'=CMD()");
    expect(neutralizeSpreadsheetFormula("+SUM(A1)")).toBe("'+SUM(A1)");
    expect(neutralizeSpreadsheetFormula("-1+1")).toBe("'-1+1");
    expect(neutralizeSpreadsheetFormula("@evil")).toBe("'@evil");
    expect(neutralizeSpreadsheetFormula("Alex")).toBe("Alex");
  });
});

describe("Rarity Analytics Engine", () => {
  it("computes deterministic ranking, tied frequencies, and percentiles", () => {
    const rows = [
      { year: 2020, month: 1, day: 1, births: 100 },
      { year: 2020, month: 1, day: 2, births: 100 }, // tie with Jan 1
      { year: 2020, month: 1, day: 3, births: 300 },
      { year: 2020, month: 2, day: 29, births: 50 }, // rarest
    ];
    const res = computeCalendarStatisticsFromDailyRows(rows, { includeFeb29: true });
    expect(res.calendarStats[0].month).toBe(2);
    expect(res.calendarStats[0].day).toBe(29);
    expect(res.calendarStats[0].rarityRank).toBe(1);
    expect(res.calendarStats[0].rarityScore).toBe(100);
    // Jan 1 and Jan 2 tie for rank 2
    expect(res.calendarStats[1].rarityRank).toBe(2);
    expect(res.calendarStats[2].rarityRank).toBe(2);
    expect(getRarityBadge(99)).toBe("Legendary");
    expect(getRarityBadge(12)).toBe("Common");
  });

  it("analyzes real US dataset deterministically and marks missing country dataset honestly", () => {
    const out = performBirthdayAnalysis({
      displayName: "Léa",
      dateOfBirth: "1998-12-25",
      countryCode: "FR",
    });
    expect(out.user.displayName).toBe("Léa");
    expect(out.countryRarity.available).toBe(false);
    expect(out.referenceRarity.available).toBe(true);
    expect(out.referenceRarity.rarityRank).toBe(1);
    expect(out.referenceRarity.rarityScore).toBe(100);
    expect(out.birthdayTwins.sameExactDate.observationType).toBe("observed");
  });
});
