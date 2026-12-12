import type { AuraProfile, BirthdayIdentityProfile } from "@/types/bornrare";
import { MONTH_NAMES } from "@/lib/date-utils";

// Chinese New Year dates (month, day) for 1900–2035 (astronomical Gregorian start of lunar year)
const CHINESE_NEW_YEAR_DATES: Record<number, [number, number]> = {
  1900: [1, 31], 1901: [2, 19], 1902: [2, 8], 1903: [1, 29], 1904: [2, 16],
  1905: [2, 4], 1906: [1, 25], 1907: [2, 13], 1908: [2, 2], 1909: [1, 22],
  1910: [2, 10], 1911: [1, 30], 1912: [2, 18], 1913: [2, 6], 1914: [1, 26],
  1915: [2, 14], 1916: [2, 3], 1917: [1, 23], 1918: [2, 11], 1919: [2, 1],
  1920: [2, 20], 1921: [2, 8], 1922: [1, 28], 1923: [2, 16], 1924: [2, 5],
  1925: [1, 24], 1926: [2, 13], 1927: [2, 2], 1928: [1, 23], 1929: [2, 10],
  1930: [1, 30], 1931: [2, 17], 1932: [2, 6], 1933: [1, 26], 1934: [2, 14],
  1935: [2, 4], 1936: [1, 24], 1937: [2, 11], 1938: [1, 31], 1939: [2, 19],
  1940: [2, 8], 1941: [1, 27], 1942: [2, 15], 1943: [2, 5], 1944: [1, 25],
  1945: [2, 13], 1946: [2, 2], 1947: [1, 22], 1948: [2, 10], 1949: [1, 29],
  1950: [2, 17], 1951: [2, 6], 1952: [1, 27], 1953: [2, 14], 1954: [2, 3],
  1955: [1, 24], 1956: [2, 12], 1957: [1, 31], 1958: [2, 18], 1959: [2, 8],
  1960: [1, 28], 1961: [2, 15], 1962: [2, 5], 1963: [1, 25], 1964: [2, 13],
  1965: [2, 2], 1966: [1, 21], 1967: [2, 9], 1968: [1, 30], 1969: [2, 17],
  1970: [2, 6], 1971: [1, 27], 1972: [2, 15], 1973: [2, 3], 1974: [1, 23],
  1975: [2, 11], 1976: [1, 31], 1977: [2, 18], 1978: [2, 7], 1979: [1, 28],
  1980: [2, 16], 1981: [2, 5], 1982: [1, 25], 1983: [2, 13], 1984: [2, 2],
  1985: [2, 20], 1986: [2, 9], 1987: [1, 29], 1988: [2, 17], 1989: [2, 6],
  1990: [1, 27], 1991: [2, 15], 1992: [2, 4], 1993: [1, 23], 1994: [2, 10],
  1995: [1, 31], 1996: [2, 19], 1997: [2, 7], 1998: [1, 28], 1999: [2, 16],
  2000: [2, 5], 2001: [1, 24], 2002: [2, 12], 2003: [2, 1], 2004: [1, 22],
  2005: [2, 9], 2006: [1, 29], 2007: [2, 18], 2008: [2, 7], 2009: [1, 26],
  2010: [2, 14], 2011: [2, 3], 2012: [1, 23], 2013: [2, 10], 2014: [1, 31],
  2015: [2, 19], 2016: [2, 8], 2017: [1, 28], 2018: [2, 16], 2019: [2, 5],
  2020: [1, 25], 2021: [2, 12], 2022: [2, 1], 2023: [1, 22], 2024: [2, 10],
  2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13],
  2030: [2, 3],
};

const CHINESE_ANIMALS = [
  "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake",
  "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig",
] as const;

const CHINESE_ELEMENTS = ["Metal", "Metal", "Water", "Water", "Wood", "Wood", "Fire", "Fire", "Earth", "Earth"] as const;

export function getWesternZodiac(month: number, day: number) {
  const signs = [
    { sign: "Capricorn", symbol: "♑", element: "Earth", range: "Dec 22 – Jan 19", check: (m: number, d: number) => (m === 12 && d >= 22) || (m === 1 && d <= 19) },
    { sign: "Aquarius", symbol: "♒", element: "Air", range: "Jan 20 – Feb 18", check: (m: number, d: number) => (m === 1 && d >= 20) || (m === 2 && d <= 18) },
    { sign: "Pisces", symbol: "♓", element: "Water", range: "Feb 19 – Mar 20", check: (m: number, d: number) => (m === 2 && d >= 19) || (m === 3 && d <= 20) },
    { sign: "Aries", symbol: "♈", element: "Fire", range: "Mar 21 – Apr 19", check: (m: number, d: number) => (m === 3 && d >= 21) || (m === 4 && d <= 19) },
    { sign: "Taurus", symbol: "♉", element: "Earth", range: "Apr 20 – May 20", check: (m: number, d: number) => (m === 4 && d >= 20) || (m === 5 && d <= 20) },
    { sign: "Gemini", symbol: "♊", element: "Air", range: "May 21 – Jun 20", check: (m: number, d: number) => (m === 5 && d >= 21) || (m === 6 && d <= 20) },
    { sign: "Cancer", symbol: "♋", element: "Water", range: "Jun 21 – Jul 22", check: (m: number, d: number) => (m === 6 && d >= 21) || (m === 7 && d <= 22) },
    { sign: "Leo", symbol: "♌", element: "Fire", range: "Jul 23 – Aug 22", check: (m: number, d: number) => (m === 7 && d >= 23) || (m === 8 && d <= 22) },
    { sign: "Virgo", symbol: "♍", element: "Earth", range: "Aug 23 – Sep 22", check: (m: number, d: number) => (m === 8 && d >= 23) || (m === 9 && d <= 22) },
    { sign: "Libra", symbol: "♎", element: "Air", range: "Sep 23 – Oct 22", check: (m: number, d: number) => (m === 9 && d >= 23) || (m === 10 && d <= 22) },
    { sign: "Scorpio", symbol: "♏", element: "Water", range: "Oct 23 – Nov 21", check: (m: number, d: number) => (m === 10 && d >= 23) || (m === 11 && d <= 21) },
    { sign: "Sagittarius", symbol: "♐", element: "Fire", range: "Nov 22 – Dec 21", check: (m: number, d: number) => (m === 11 && d >= 22) || (m === 12 && d <= 21) },
  ];
  const matched = signs.find((s) => s.check(month, day)) ?? signs[0];
  return {
    sign: matched.sign,
    symbol: matched.symbol,
    element: matched.element,
    dateRange: matched.range,
  };
}

export function getChineseZodiac(year: number, month: number, day: number) {
  const cny = CHINESE_NEW_YEAR_DATES[year] ?? [2, 4];
  const isBeforeCny = month < cny[0] || (month === cny[0] && day < cny[1]);
  const zodiacYear = isBeforeCny ? year - 1 : year;
  const animalIndex = ((zodiacYear - 1900) % 12 + 12) % 12;
  const elementIndex = ((zodiacYear % 10) + 10) % 10;
  const yinYang: "Yin" | "Yang" = zodiacYear % 2 === 0 ? "Yang" : "Yin";
  return {
    animal: CHINESE_ANIMALS[animalIndex],
    element: CHINESE_ELEMENTS[elementIndex],
    yinYang,
    lunarYearNote: `Adjusted for Chinese New Year (${MONTH_NAMES[cny[0] - 1]} ${cny[1]}, ${year}).`,
  };
}

const BIRTHSTONES = [
  "Garnet", "Amethyst", "Aquamarine", "Diamond", "Emerald", "Pearl & Alexandrite",
  "Ruby", "Peridot", "Sapphire", "Opal & Tourmaline", "Topaz & Citrine", "Turquoise & Tanzanite",
];

const BIRTH_FLOWERS = [
  "Carnation & Snowdrop", "Violet & Iris", "Daffodil", "Daisy & Sweet Pea",
  "Lily of the Valley", "Rose & Honeysuckle", "Larkspur & Water Lily", "Gladiolus & Poppy",
  "Aster & Morning Glory", "Marigold & Cosmos", "Chrysanthemum", "Narcissus & Holly",
];

const BIRTH_COLORS = [
  { name: "Caramel & Frost Blue", hex: "#60A5FA" },
  { name: "Violet Dusk", hex: "#A78BFA" },
  { name: "Aquamarine Mist", hex: "#22D3EE" },
  { name: "Starlight White", hex: "#E2E8F0" },
  { name: "Emerald Pulse", hex: "#34D399" },
  { name: "Pearl Rose", hex: "#F472B6" },
  { name: "Crimson Nova", hex: "#FB7185" },
  { name: "Solar Peridot", hex: "#A3E635" },
  { name: "Sapphire Deep", hex: "#3B82F6" },
  { name: "Amber Opal", hex: "#FBBF24" },
  { name: "Golden Topaz", hex: "#F59E0B" },
  { name: "Celestial Turquoise", hex: "#2DD4BF" },
];

const AURA_THEMES: Array<{
  title: string;
  colors: [string, string, string];
  description: string;
  element: string;
}> = [
  {
    title: "Cosmic Explorer",
    colors: ["#8B5CF6", "#3B82F6", "#22D3EE"],
    description: "Curious, expansive, and drawn toward uncharted horizons and big questions.",
    element: "Nebula",
  },
  {
    title: "Solar Flame",
    colors: ["#FBBF24", "#F97316", "#EC4899"],
    description: "Radiant warmth and magnetic energy that brightens every gathering you enter.",
    element: "Solar",
  },
  {
    title: "Lunar Dreamer",
    colors: ["#6366F1", "#A855F7", "#E2E8F0"],
    description: "Reflective, imaginative, and attuned to subtle rhythms others overlook.",
    element: "Lunar",
  },
  {
    title: "Midnight Visionary",
    colors: ["#1E1B4B", "#7C3AED", "#22D3EE"],
    description: "Calm intensity paired with sharp creative foresight under starlit skies.",
    element: "Obsidian",
  },
  {
    title: "Aurora Spirit",
    colors: ["#22C55E", "#22D3EE", "#8B5CF6"],
    description: "Fluid adaptability and luminous calm inspired by polar night ribbons.",
    element: "Aurora",
  },
  {
    title: "Golden Horizon",
    colors: ["#F59E0B", "#FBBF24", "#38BDF8"],
    description: "Steady optimism and grounded clarity at the meeting point of earth and sky.",
    element: "Horizon",
  },
  {
    title: "Electric Nova",
    colors: ["#EC4899", "#8B5CF6", "#22D3EE"],
    description: "High-voltage originality with a spark for turning ordinary days unforgettable.",
    element: "Plasma",
  },
  {
    title: "Ocean Soul",
    colors: ["#0EA5E9", "#22D3EE", "#3B82F6"],
    description: "Deep emotional resonance, steady tides, and effortless resilience.",
    element: "Tidal",
  },
];

const SYMBOLIC_TITLES = [
  "Archivist of Starlight",
  "Keeper of the Calendar Tide",
  "Navigator of Rare Moments",
  "Chronicler of Cosmic Symmetry",
  "Beacon of the Quiet Orbit",
  "Voyager of the Golden Meridian",
  "Architect of Neon Horizons",
  "Listener to Deep Time",
];

const BIRTHDAY_QUOTES = [
  "Across billions of turns around the sun, your arrival carved a signature moment in calendar history.",
  "Every calendar day carries its own cadence—yours arrives with a quiet distinction worth celebrating.",
  "Time remembers milestones in orbits and seasons; your birthday marks a chapter uniquely yours.",
  "Statistics describe the crowd, while your story gives the date its meaning.",
  "From rare leap-year echoes to sunlit weekends, every birth date holds its own constellation of facts.",
  "You share the calendar with millions, yet no two paths through those days ever look alike.",
  "A single date on Earth's timeline, illuminated by everything you have built since.",
  "Look up at the same sky that greeted your first day—every orbit adds a new layer to the journey.",
];

export function generateDeterministicAura(
  year: number,
  month: number,
  day: number
): AuraProfile {
  const hash = (year * 37 + month * 101 + day * 257) % AURA_THEMES.length;
  const theme = AURA_THEMES[Math.abs(hash)];
  return {
    ...theme,
    entertainmentNotice:
      "Symbolic entertainment profile generated deterministically from your birth date.",
  };
}

export function buildBirthdayIdentity(params: {
  year: number;
  month: number;
  day: number;
  isWeekendBirth: boolean;
  rarityScore: number | null;
}): BirthdayIdentityProfile {
  const { year, month, day, isWeekendBirth, rarityScore } = params;
  const westernZodiac = getWesternZodiac(month, day);
  const chineseZodiac = getChineseZodiac(year, month, day);
  const aura = generateDeterministicAura(year, month, day);

  const titleIndex = (year * 13 + month * 7 + day * 19) % SYMBOLIC_TITLES.length;
  const quoteIndex = (year * 17 + month * 31 + day * 11) % BIRTHDAY_QUOTES.length;

  const badges: Array<{ id: string; title: string; description: string }> = [];
  if (month === 2 && day === 29) {
    badges.push({
      id: "leap-day-legend",
      title: "Leap Day Legend",
      description: "Born on February 29, a calendar date occurring once every four years (with century exceptions).",
    });
  }
  if (isWeekendBirth) {
    badges.push({
      id: "weekend-arrival",
      title: "Weekend Arrival",
      description: "Born on a Saturday or Sunday, when scheduled hospital deliveries are typically lower.",
    });
  }
  if (month === 1 && day === 1) {
    badges.push({
      id: "new-year-arrival",
      title: "New Year Arrival",
      description: "Born on January 1, the opening day of the Gregorian calendar year.",
    });
  }
  if (month === 12 && day === 25) {
    badges.push({
      id: "christmas-birthday",
      title: "Christmas Birthday",
      description: "Born on December 25, historically one of the lowest-volume birth dates in US & UK records.",
    });
  }
  if (year === 2000) {
    badges.push({
      id: "millennium-birthday",
      title: "Millennium Birthday",
      description: "Born in the year 2000 at the turn of the 21st century.",
    });
  }
  if (rarityScore !== null && rarityScore >= 90) {
    badges.push({
      id: "ultra-rare-birthday",
      title: "Ultra Rare Birthday",
      description: "Ranked in the top 10% rarest calendar birthdays in the active reference dataset.",
    });
  }
  badges.push({
    id: "birthday-twin-finder",
    title: "Birthday Twin Finder",
    description: "Unlocked your birthday identity report and calendar twin breakdown.",
  });

  return {
    westernZodiac,
    chineseZodiac,
    birthstone: BIRTHSTONES[month - 1] ?? "Crystal",
    birthFlower: BIRTH_FLOWERS[month - 1] ?? "Wildflower",
    birthColor: BIRTH_COLORS[month - 1] ?? { name: "Cosmic Indigo", hex: "#8B5CF6" },
    aura,
    symbolicTitle: SYMBOLIC_TITLES[titleIndex],
    quote: BIRTHDAY_QUOTES[quoteIndex],
    badges,
    entertainmentDisclaimer:
      "Zodiac signs, birthstones, birth flowers, symbolic titles, badges, and aura profiles are entertainment features and are not scientific assessments.",
  };
}
