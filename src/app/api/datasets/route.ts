import { NextResponse } from "next/server";
import { getAllAvailableDatasets } from "@/lib/rarity-engine/datasets";
import { listCustomDatasets } from "@/lib/storage/data-store";

export async function GET() {
  const custom = await listCustomDatasets();
  const datasets = getAllAvailableDatasets(custom);
  return NextResponse.json({ datasets });
}
