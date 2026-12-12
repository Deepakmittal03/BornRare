import { NextRequest, NextResponse } from "next/server";
import {
  getDefaultReferenceDataset,
  loadDatasetBySlugOrId,
} from "@/lib/rarity-engine/datasets";
import { listCustomDatasets } from "@/lib/storage/data-store";
import { formatCalendarDate } from "@/lib/date-utils";
import { getRarityBadge } from "@/lib/rarity-engine";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("dataset");
  const custom = await listCustomDatasets();
  const dataset =
    (slug ? loadDatasetBySlugOrId(slug, custom) : null) ??
    getDefaultReferenceDataset(custom);

  if (!dataset) {
    return NextResponse.json({ error: "Dataset not found." }, { status: 404 });
  }

  const averageFrequency = 100 / dataset.calendarStats.length;

  const days = dataset.calendarStats.map((s) => ({
    month: s.month,
    day: s.day,
    label: formatCalendarDate(s.month, s.day),
    birthCount: s.birthCount,
    calendarExposure: s.calendarExposure,
    normalizedFrequency: s.normalizedFrequency,
    rawFrequency: s.rawFrequency,
    rarityRank: s.rarityRank,
    rarityPercentile: s.rarityPercentile,
    rarityScore: s.rarityScore,
    rarityBadge: getRarityBadge(s.rarityScore),
    deltaFromAverage: Number((s.normalizedFrequency - averageFrequency).toFixed(6)),
  }));

  return NextResponse.json({
    dataset: dataset.metadata,
    averageFrequency: Number(averageFrequency.toFixed(6)),
    days,
  });
}
