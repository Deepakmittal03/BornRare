import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import {
  computeCalendarStatisticsFromDailyRows,
  type CompiledDataset,
  type DailyBirthRow,
} from "@/lib/rarity-engine";
import { logAdminAudit, saveCustomDataset } from "@/lib/storage/data-store";

const ImportSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  datasetName: z.string().trim().min(3).max(160),
  sourceOrganization: z.string().trim().min(2).max(160),
  sourceUrl: z.string().url(),
  countryCode: z.string().trim().length(2).toUpperCase().nullable().optional(),
  geographicScope: z.string().trim().min(2).max(160),
  datasetVersion: z.string().trim().min(1).max(40).default("1.0"),
  methodology: z.string().trim().min(10).max(1000),
  license: z.string().trim().min(2).max(160),
  limitations: z.string().trim().min(10).max(1000),
  isDefaultReference: z.boolean().default(false),
  csvContent: z.string().min(10).max(5_000_000),
  previewOnly: z.boolean().default(false),
});

function parseDailyBirthCsv(csvText: string): DailyBirthRow[] {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const yearIdx = headers.indexOf("year");
  const monthIdx = headers.indexOf("month");
  const dayIdx =
    headers.indexOf("date_of_month") >= 0
      ? headers.indexOf("date_of_month")
      : headers.indexOf("day");
  const birthsIdx = headers.indexOf("births");

  if (yearIdx < 0 || monthIdx < 0 || dayIdx < 0 || birthsIdx < 0) {
    throw new Error(
      "CSV header must include columns: year, month, day (or date_of_month), births."
    );
  }

  const seenDates = new Set<string>();
  const rows: DailyBirthRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(",");
    const year = Number(cols[yearIdx]);
    const month = Number(cols[monthIdx]);
    const day = Number(cols[dayIdx]);
    const births = Number(cols[birthsIdx]);
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || !Number.isFinite(births)) {
      continue;
    }
    const key = `${year}-${month}-${day}`;
    if (seenDates.has(key)) {
      throw new Error(`Duplicate date row detected in CSV: ${key}`);
    }
    seenDates.add(key);
    rows.push({ year, month, day, births });
  }

  if (rows.length < 30) {
    throw new Error("Uploaded dataset must contain at least 30 valid daily rows.");
  }
  return rows;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = ImportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid dataset metadata." },
      { status: 400 }
    );
  }

  try {
    const rows = parseDailyBirthCsv(parsed.data.csvContent);
    const computed = computeCalendarStatisticsFromDailyRows(rows, { includeFeb29: true });

    const compiled: CompiledDataset = {
      metadata: {
        id: crypto.randomUUID(),
        slug: parsed.data.slug,
        datasetName: parsed.data.datasetName,
        sourceOrganization: parsed.data.sourceOrganization,
        sourceUrl: parsed.data.sourceUrl,
        countryCode: parsed.data.countryCode ?? null,
        geographicScope: parsed.data.geographicScope,
        coverageStart: computed.coverageStart,
        coverageEnd: computed.coverageEnd,
        totalBirths: computed.totalBirths,
        granularity: "daily",
        datasetVersion: parsed.data.datasetVersion,
        methodology: parsed.data.methodology,
        license: parsed.data.license,
        limitations: parsed.data.limitations,
        isDefaultReference: parsed.data.isDefaultReference,
      },
      calendarStats: computed.calendarStats,
      weekdayStats: computed.weekdayStats,
      monthStats: computed.monthStats,
      dailyRecords: computed.dailyRecords,
    };

    if (parsed.data.previewOnly) {
      return NextResponse.json({
        preview: true,
        metadata: compiled.metadata,
        rowCount: rows.length,
        calendarDaysCovered: compiled.calendarStats.length,
        rarestSample: compiled.calendarStats.slice(0, 5),
      });
    }

    await saveCustomDataset(compiled);
    await logAdminAudit({
      adminEmail: session.email,
      action: "import_dataset",
      resourceType: "dataset",
      resourceId: compiled.metadata.slug,
    });

    return NextResponse.json(
      {
        imported: true,
        metadata: compiled.metadata,
        calendarDaysCovered: compiled.calendarStats.length,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Dataset import failed." },
      { status: 400 }
    );
  }
}
