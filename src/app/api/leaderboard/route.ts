import { NextRequest, NextResponse } from "next/server";
import {
  listCustomDatasets,
  listLeaderboardEntries,
  reportLeaderboardEntry,
} from "@/lib/storage/data-store";
import { getDefaultReferenceDataset, loadDatasetBySlugOrId } from "@/lib/rarity-engine/datasets";
import { formatCalendarDate } from "@/lib/date-utils";
import { getRarityBadge } from "@/lib/rarity-engine";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const datasetSlug = params.get("dataset");
  const monthFilter = params.get("month") ? Number(params.get("month")) : undefined;
  const countryCode = params.get("country") || undefined;
  const search = params.get("search") || undefined;
  const page = Number(params.get("page") || 1);
  const pageSize = Number(params.get("pageSize") || 20);

  const custom = await listCustomDatasets();
  const dataset =
    (datasetSlug ? loadDatasetBySlugOrId(datasetSlug, custom) : null) ??
    getDefaultReferenceDataset(custom);

  let filteredStats = dataset?.calendarStats ?? [];
  if (monthFilter && monthFilter >= 1 && monthFilter <= 12) {
    filteredStats = filteredStats.filter((s) => s.month === monthFilter);
  }

  const rarest = filteredStats.slice(0, 10).map((s) => ({
    ...s,
    label: formatCalendarDate(s.month, s.day),
    badge: getRarityBadge(s.rarityScore),
  }));

  const mostCommon = [...filteredStats]
    .slice(-10)
    .reverse()
    .map((s) => ({
      ...s,
      label: formatCalendarDate(s.month, s.day),
      badge: getRarityBadge(s.rarityScore),
    }));

  const community = await listLeaderboardEntries({
    countryCode,
    search,
    page,
    pageSize,
  });

  // Never expose full dates of birth in community leaderboard entries
  const safeCommunityItems = community.items.map((item) => ({
    id: item.id,
    publicDisplayName: item.publicDisplayName,
    publicCountry: item.publicCountry,
    countryCode: item.countryCode,
    calendarLabel: formatCalendarDate(item.birthMonth, item.birthDay),
    rarityScore: item.rarityScore,
    rarityBadge: item.rarityBadge,
    createdAt: item.createdAt,
  }));

  return NextResponse.json({
    dataset: dataset?.metadata ?? null,
    statistical: {
      rarest,
      mostCommon,
    },
    community: {
      items: safeCommunityItems,
      total: community.total,
      page,
      pageSize,
    },
  });
}

export async function POST(req: NextRequest) {
  let body: { action?: string; entryId?: string };
  try {
    body = (await req.json()) as { action?: string; entryId?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (body.action === "report" && body.entryId) {
    const ok = await reportLeaderboardEntry(body.entryId);
    if (!ok) {
      return NextResponse.json({ error: "Leaderboard entry not found." }, { status: 404 });
    }
    return NextResponse.json({ reported: true });
  }

  return NextResponse.json({ error: "Unsupported leaderboard action." }, { status: 400 });
}
