import type { LifeMilestone } from "@/types/bornrare";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1] ?? 0;
}

export interface ParsedDob {
  year: number;
  month: number;
  day: number;
  isoDate: string;
}

/**
 * Validates YYYY-MM-DD strictly without UTC rollover bugs.
 */
export function parseAndValidateDob(
  input: string,
  referenceNow: Date = new Date()
): { valid: true; dob: ParsedDob } | { valid: false; error: string } {
  const trimmed = input.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, error: "Date of birth must be in YYYY-MM-DD format." };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900) {
    return { valid: false, error: "Birth year must be 1900 or later." };
  }

  if (month < 1 || month > 12) {
    return { valid: false, error: "Birth month must be between 1 and 12." };
  }

  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    if (month === 2 && day === 29) {
      return { valid: false, error: `${year} is not a leap year, so February 29 is invalid.` };
    }
    return {
      valid: false,
      error: `${MONTH_NAMES[month - 1]} ${year} only has ${maxDay} days.`,
    };
  }

  const refYear = referenceNow.getFullYear();
  const refMonth = referenceNow.getMonth() + 1;
  const refDay = referenceNow.getDate();

  if (
    year > refYear ||
    (year === refYear && month > refMonth) ||
    (year === refYear && month === refMonth && day > refDay)
  ) {
    return { valid: false, error: "Date of birth cannot be in the future." };
  }

  return {
    valid: true,
    dob: {
      year,
      month,
      day,
      isoDate: `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    },
  };
}

export function formatCalendarDate(month: number, day: number): string {
  return `${MONTH_NAMES[month - 1] ?? "Unknown"} ${day}`;
}

export function formatFullDate(year: number, month: number, day: number): string {
  return `${MONTH_NAMES[month - 1] ?? "Unknown"} ${day}, ${year}`;
}

export function getWeekdayUTC(year: number, month: number, day: number): string {
  const dt = new Date(Date.UTC(year, month - 1, day));
  return WEEKDAY_NAMES[dt.getUTCDay()];
}

export function getDayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / 86_400_000) + 1;
}

export function getIsoWeekNumber(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

export function getSeasonForMonth(
  month: number,
  hemisphere: "Northern" | "Southern" | "Equatorial"
): string {
  if (hemisphere === "Equatorial") {
    return "Equatorial / Tropical";
  }
  const north =
    month === 12 || month <= 2
      ? "Winter"
      : month >= 3 && month <= 5
        ? "Spring"
        : month >= 6 && month <= 8
          ? "Summer"
          : "Autumn";
  if (hemisphere === "Northern") return north;
  const swap: Record<string, string> = {
    Winter: "Summer",
    Spring: "Autumn",
    Summer: "Winter",
    Autumn: "Spring",
  };
  return swap[north];
}

export function getGenerationClassification(year: number): {
  label: string;
  note: string;
} {
  if (year >= 2025) {
    return {
      label: "Generation Beta",
      note: "Conventional demographic cohort (2025–present; boundaries vary across researchers).",
    };
  }
  if (year >= 2013) {
    return {
      label: "Generation Alpha",
      note: "Conventional demographic cohort (approx. 2013–2024; boundaries vary across institutions).",
    };
  }
  if (year >= 1997) {
    return {
      label: "Generation Z",
      note: "Conventional Pew Research cohort (1997–2012; not a scientific boundary).",
    };
  }
  if (year >= 1981) {
    return {
      label: "Millennial",
      note: "Conventional Pew Research cohort (1981–1996; not a scientific boundary).",
    };
  }
  if (year >= 1965) {
    return {
      label: "Generation X",
      note: "Conventional Pew Research cohort (1965–1980; not a scientific boundary).",
    };
  }
  if (year >= 1946) {
    return {
      label: "Baby Boomer",
      note: "Conventional demographic cohort (1946–1964; not a scientific boundary).",
    };
  }
  if (year >= 1928) {
    return {
      label: "Silent Generation",
      note: "Conventional demographic cohort (1928–1945; not a scientific boundary).",
    };
  }
  return {
    label: "Greatest Generation",
    note: "Conventional demographic cohort (born before 1928; not a scientific boundary).",
  };
}

export function calculateAgeYears(
  dob: { year: number; month: number; day: number },
  refDate: Date = new Date()
): number {
  const refY = refDate.getFullYear();
  const refM = refDate.getMonth() + 1;
  const refD = refDate.getDate();

  let age = refY - dob.year;
  if (refM < dob.month || (refM === dob.month && refD < dob.day)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function countLeapDaysExperienced(
  dob: { year: number; month: number; day: number },
  refDate: Date = new Date()
): number {
  const startMs = Date.UTC(dob.year, dob.month - 1, dob.day);
  const endMs = Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  let count = 0;

  for (let y = dob.year; y <= refDate.getFullYear(); y++) {
    if (isLeapYear(y)) {
      const feb29Ms = Date.UTC(y, 1, 29);
      if (feb29Ms >= startMs && feb29Ms <= endMs) {
        count += 1;
      }
    }
  }
  return count;
}

export function getNextBirthdayDate(
  dob: { year: number; month: number; day: number },
  refDate: Date = new Date(),
  feb29Preference: "feb28" | "mar1" = "mar1"
): { year: number; month: number; day: number; iso: string; label: string; isToday: boolean } {
  const refY = refDate.getFullYear();
  const refM = refDate.getMonth() + 1;
  const refD = refDate.getDate();

  const resolveForYear = (targetYear: number): { month: number; day: number } => {
    if (dob.month === 2 && dob.day === 29 && !isLeapYear(targetYear)) {
      return feb29Preference === "feb28"
        ? { month: 2, day: 28 }
        : { month: 3, day: 1 };
    }
    return { month: dob.month, day: dob.day };
  };

  const thisYearResolved = resolveForYear(refY);
  const isToday = thisYearResolved.month === refM && thisYearResolved.day === refD;

  let targetYear = refY;
  if (
    !isToday &&
    (thisYearResolved.month < refM ||
      (thisYearResolved.month === refM && thisYearResolved.day < refD))
  ) {
    targetYear = refY + 1;
  }

  const resolved = resolveForYear(targetYear);
  const iso = `${targetYear}-${String(resolved.month).padStart(2, "0")}-${String(resolved.day).padStart(2, "0")}`;
  return {
    year: targetYear,
    month: resolved.month,
    day: resolved.day,
    iso,
    label: formatFullDate(targetYear, resolved.month, resolved.day),
    isToday,
  };
}

export function computeLifeStatsAndMilestones(
  dob: { year: number; month: number; day: number },
  refDate: Date = new Date(),
  feb29Preference: "feb28" | "mar1" = "mar1"
) {
  const birthUtc = Date.UTC(dob.year, dob.month - 1, dob.day);
  const todayUtc = Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const daysSinceBirth = Math.max(0, Math.floor((todayUtc - birthUtc) / 86_400_000));
  const weeksSinceBirth = Math.floor(daysSinceBirth / 7);

  const ageYears = calculateAgeYears(dob, refDate);
  let monthsSinceBirth =
    (refDate.getFullYear() - dob.year) * 12 + (refDate.getMonth() + 1 - dob.month);
  if (refDate.getDate() < dob.day) {
    monthsSinceBirth -= 1;
  }
  monthsSinceBirth = Math.max(0, monthsSinceBirth);

  // Elapsed time from midnight of DOB in reference clock (approximate because exact birth time is not collected)
  const approxElapsedMs = Math.max(0, refDate.getTime() - birthUtc);
  const approxHoursSinceBirth = Math.floor(approxElapsedMs / 3_600_000);
  const approxMinutesSinceBirth = Math.floor(approxElapsedMs / 60_000);
  const approxSecondsSinceBirth = Math.floor(approxElapsedMs / 1_000);

  const leapDaysExperienced = countLeapDaysExperienced(dob, refDate);
  const birthdaysCelebrated =
    dob.month === 2 && dob.day === 29 ? leapDaysExperienced : ageYears;

  const nextBday = getNextBirthdayDate(dob, refDate, feb29Preference);
  const nextBdayUtc = Date.UTC(nextBday.year, nextBday.month - 1, nextBday.day);
  const daysUntil = nextBday.isToday
    ? 0
    : Math.max(0, Math.ceil((nextBdayUtc - todayUtc) / 86_400_000));

  const ageOnNextBirthday = nextBday.isToday ? ageYears : nextBday.year - dob.year;

  // Next milestone age (multiples of 10 or 18/21/25/30/40/50/60/70/80/90/100)
  const milestoneAges = [18, 21, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100];
  const nextMilestoneAge =
    milestoneAges.find((m) => m > ageYears) ?? Math.ceil((ageYears + 1) / 10) * 10;

  const dayMilestones = [5_000, 10_000, 15_000, 20_000, 25_000, 30_000];
  const milestones: LifeMilestone[] = dayMilestones.map((targetDays) => {
    const targetMs = birthUtc + targetDays * 86_400_000;
    const dt = new Date(targetMs);
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    const diffDays = Math.ceil((targetMs - todayUtc) / 86_400_000);
    return {
      id: `days-${targetDays}`,
      label: `${targetDays.toLocaleString("en-US")} days alive`,
      targetDate: iso,
      isPast: diffDays <= 0,
      daysUntil: Math.max(0, diffDays),
      isApproximate: false,
    };
  });

  // 1 billion approximate seconds (~11,574.074 days)
  const billionSecMs = birthUtc + 1_000_000_000 * 1_000;
  const billionDt = new Date(billionSecMs);
  const billionIso = `${billionDt.getUTCFullYear()}-${String(billionDt.getUTCMonth() + 1).padStart(2, "0")}-${String(billionDt.getUTCDate()).padStart(2, "0")}`;
  const billionDiffDays = Math.ceil((billionSecMs - todayUtc) / 86_400_000);
  milestones.push({
    id: "seconds-1b",
    label: "1 billion approximate seconds since birth",
    targetDate: billionIso,
    isPast: billionDiffDays <= 0,
    daysUntil: Math.max(0, billionDiffDays),
    isApproximate: true,
  });

  milestones.sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  return {
    lifeStats: {
      ageYears,
      monthsSinceBirth,
      weeksSinceBirth,
      daysSinceBirth,
      approxHoursSinceBirth,
      approxMinutesSinceBirth,
      approxSecondsSinceBirth,
      birthdaysCelebrated,
      leapDaysExperienced,
      approximateNote:
        "Hour, minute, and second totals are approximate because exact birth time and birth timezone are not collected.",
    },
    countdown: {
      nextBirthdayIso: nextBday.iso,
      nextBirthdayLabel: nextBday.label,
      ageOnNextBirthday,
      daysUntil,
      nextMilestoneAge,
      nextMilestoneYearsUntil: Math.max(0, nextMilestoneAge - ageYears),
      feb29PreferenceSupported: dob.month === 2 && dob.day === 29,
    },
    isBirthdayToday: nextBday.isToday,
    nextBirthdayWeekday: getWeekdayUTC(nextBday.year, nextBday.month, nextBday.day),
    milestones,
  };
}
