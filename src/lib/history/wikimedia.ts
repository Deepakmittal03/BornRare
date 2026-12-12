import { MONTH_NAMES } from "@/lib/date-utils";

export interface HistoricalEventItem {
  year: number;
  text: string;
  category: "selected" | "birth" | "event";
  url?: string;
}

export interface OnThisDayResult {
  month: number;
  day: number;
  dateLabel: string;
  events: HistoricalEventItem[];
  births: HistoricalEventItem[];
  sourceName: string;
  sourceUrl: string;
  cached: boolean;
  error?: string;
}

interface CacheEntry {
  data: OnThisDayResult;
  expiresAt: number;
}

const historyCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export async function fetchOnThisDayHistory(
  month: number,
  day: number
): Promise<OnThisDayResult> {
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  const key = `${mm}-${dd}`;
  const now = Date.now();

  const cached = historyCache.get(key);
  if (cached && cached.expiresAt > now) {
    return { ...cached.data, cached: true };
  }

  const dateLabel = `${MONTH_NAMES[month - 1] ?? "Month"} ${day}`;
  const endpoint = `https://en.wikipedia.org/api/rest_v1/feed/onthisday/all/${mm}/${dd}`;
  const wikiPageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(
    `${MONTH_NAMES[month - 1]}_${day}`
  )}`;

  try {
    const resp = await fetch(endpoint, {
      headers: {
        "User-Agent": "BornRare/1.0 (https://bornrare.app; contact@bornrare.app)",
        Accept: "application/json",
      },
      next: { revalidate: 21600 },
    });

    if (!resp.ok) {
      return {
        month,
        day,
        dateLabel,
        events: [],
        births: [],
        sourceName: "Wikimedia / Wikipedia On This Day API",
        sourceUrl: wikiPageUrl,
        cached: false,
        error: `Wikimedia API returned status ${resp.status}. Please try again shortly.`,
      };
    }

    const payload = (await resp.json()) as {
      selected?: Array<{ year?: number; text?: string; pages?: Array<{ content_urls?: { desktop?: { page?: string } } }> }>;
      events?: Array<{ year?: number; text?: string; pages?: Array<{ content_urls?: { desktop?: { page?: string } } }> }>;
      births?: Array<{ year?: number; text?: string; pages?: Array<{ content_urls?: { desktop?: { page?: string } } }> }>;
    };

    const rawEvents = [...(payload.selected ?? []), ...(payload.events ?? [])];
    const seen = new Set<string>();
    const events: HistoricalEventItem[] = [];

    for (const item of rawEvents) {
      if (!item.text || typeof item.year !== "number") continue;
      const clean = stripHtml(item.text);
      if (seen.has(clean)) continue;
      seen.add(clean);
      events.push({
        year: item.year,
        text: clean,
        category: "event",
        url: item.pages?.[0]?.content_urls?.desktop?.page,
      });
      if (events.length >= 12) break;
    }

    const births: HistoricalEventItem[] = [];
    for (const item of payload.births ?? []) {
      if (!item.text || typeof item.year !== "number") continue;
      births.push({
        year: item.year,
        text: stripHtml(item.text),
        category: "birth",
        url: item.pages?.[0]?.content_urls?.desktop?.page,
      });
      if (births.length >= 12) break;
    }

    const result: OnThisDayResult = {
      month,
      day,
      dateLabel,
      events,
      births,
      sourceName: "Wikimedia REST API (CC BY-SA 4.0)",
      sourceUrl: wikiPageUrl,
      cached: false,
    };

    historyCache.set(key, { data: result, expiresAt: now + CACHE_TTL_MS });
    return result;
  } catch {
    return {
      month,
      day,
      dateLabel,
      events: [],
      births: [],
      sourceName: "Wikimedia REST API",
      sourceUrl: wikiPageUrl,
      cached: false,
      error: "Unable to reach Wikimedia On This Day API from this environment.",
    };
  }
}
