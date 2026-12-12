import { NextRequest, NextResponse } from "next/server";
import {
  getDefaultReferenceDataset,
  loadDatasetBySlugOrId,
} from "@/lib/rarity-engine/datasets";
import { getPublicCommunityStats, listCustomDatasets } from "@/lib/storage/data-store";
import { formatCalendarDate } from "@/lib/date-utils";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("dataset");
  const custom = await listCustomDatasets();
  const dataset =
    (slug ? loadDatasetBySlugOrId(slug, custom) : null) ??
    getDefaultReferenceDataset(custom);

  if (!dataset) {
    return NextResponse.json({ error: "No dataset available." }, { status: 404 });
  }

  const community = await getPublicCommunityStats();

  // Stats are sorted ascending by normalizedFrequency
  const top10Rarest = dataset.calendarStats.slice(0, 10).map((s) => ({
    ...s,
    label: formatCalendarDate(s.month, s.day),
  }));
  const top10Common = [...dataset.calendarStats]
    .slice(-10)
    .reverse()
    .map((s) => ({
      ...s,
      label: formatCalendarDate(s.month, s.day),
    }));

  return NextResponse.json({
    dataset: dataset.metadata,
    monthStats: dataset.monthStats,
    weekdayStats: dataset.weekdayStats,
    top10Rarest,
    top10Common,
    community,
  });
}
