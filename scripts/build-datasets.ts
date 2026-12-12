import fs from "node:fs";
import path from "node:path";
import type { CompiledDataset, DailyBirthRow } from "@/lib/rarity-engine";
import { computeCalendarStatisticsFromDailyRows } from "@/lib/rarity-engine";
import type { DatasetMetadata } from "@/types/bornrare";

function parseFiveThirtyEightCsv(csvText: string): DailyBirthRow[] {
  const lines = csvText.trim().split(/\r?\n/);
  const rows: DailyBirthRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(",");
    if (parts.length < 5) continue;
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    const dayOfWeek = Number(parts[3]);
    const births = Number(parts[4]);
    if (
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      Number.isInteger(day) &&
      Number.isFinite(births)
    ) {
      rows.push({ year, month, day, dayOfWeek, births });
    }
  }
  return rows;
}

function main() {
  const rawDir = path.join(process.cwd(), "datasets", "raw");
  const outDir = path.join(process.cwd(), "datasets", "processed");
  fs.mkdirSync(outDir, { recursive: true });

  const ssaCsv = fs.readFileSync(path.join(rawDir, "US_births_2000-2014_SSA.csv"), "utf8");
  const cdcCsv = fs.readFileSync(path.join(rawDir, "US_births_1994-2003_CDC_NCHS.csv"), "utf8");

  const ssaRows = parseFiveThirtyEightCsv(ssaCsv);
  const cdcRows = parseFiveThirtyEightCsv(cdcCsv);

  // Non-overlapping combined US reference: 1994–1999 from CDC/NCHS + 2000–2014 from US SSA
  const cdcPre2000 = cdcRows.filter((r) => r.year >= 1994 && r.year <= 1999);
  const combinedRows = [...cdcPre2000, ...ssaRows];

  const specs: Array<{
    rows: DailyBirthRow[];
    meta: Omit<DatasetMetadata, "coverageStart" | "coverageEnd" | "totalBirths">;
  }> = [
    {
      rows: combinedRows,
      meta: {
        id: "11111111-1111-4111-8111-111111111101",
        slug: "us-cdc-ssa-1994-2014",
        datasetName: "United States Daily Births (CDC/NCHS + SSA, 1994–2014)",
        sourceOrganization: "US Centers for Disease Control (NCHS) & Social Security Administration (compiled via FiveThirtyEight)",
        sourceUrl: "https://github.com/fivethirtyeight/data/tree/master/births",
        countryCode: "US",
        geographicScope: "United States Reference Population (1994–2014)",
        granularity: "daily",
        datasetVersion: "2016.1-combined",
        methodology:
          "Combines non-overlapping daily live-birth records from CDC/NCHS (1994–1999) and US Social Security Administration (2000–2014). Calendar frequencies are exposure-normalized by dividing each calendar day's total births by the number of times that calendar date occurred in the 21-year span.",
        license: "CC BY 4.0 (FiveThirtyEight compilation of US Government public data)",
        limitations:
          "Covers United States births between 1994 and 2014 only; does not represent global human birth seasonality or countries with different holiday/delivery practices. Births after 2014 or before 1994 use calendar-day distributions rather than observed year-specific daily counts.",
        isDefaultReference: true,
      },
    },
    {
      rows: ssaRows,
      meta: {
        id: "11111111-1111-4111-8111-111111111102",
        slug: "us-ssa-2000-2014",
        datasetName: "United States Daily Births (SSA, 2000–2014)",
        sourceOrganization: "US Social Security Administration (compiled via FiveThirtyEight)",
        sourceUrl: "https://raw.githubusercontent.com/fivethirtyeight/data/master/births/US_births_2000-2014_SSA.csv",
        countryCode: "US",
        geographicScope: "United States (2000–2014)",
        granularity: "daily",
        datasetVersion: "2016.1-ssa",
        methodology:
          "Daily birth counts recorded by the US Social Security Administration from 2000 through 2014, normalized by calendar-day exposure across the 15-year window.",
        license: "CC BY 4.0",
        limitations:
          "Represents US Social Security number applications/births from 2000–2014. Not directly transferable to non-US populations.",
        isDefaultReference: false,
      },
    },
    {
      rows: cdcRows,
      meta: {
        id: "11111111-1111-4111-8111-111111111103",
        slug: "us-cdc-1994-2003",
        datasetName: "United States Daily Births (CDC/NCHS, 1994–2003)",
        sourceOrganization: "US Centers for Disease Control and Prevention / NCHS (compiled via FiveThirtyEight)",
        sourceUrl: "https://raw.githubusercontent.com/fivethirtyeight/data/master/births/US_births_1994-2003_CDC_NCHS.csv",
        countryCode: "US",
        geographicScope: "United States (1994–2003)",
        granularity: "daily",
        datasetVersion: "2016.1-cdc",
        methodology:
          "Daily live-birth counts compiled from CDC National Center for Health Statistics natality files (1994–2003), normalized by calendar-day exposure.",
        license: "CC BY 4.0",
        limitations:
          "Covers US births from 1994–2003 only; includes two leap days (1996, 2000).",
        isDefaultReference: false,
      },
    },
  ];

  const catalog: DatasetMetadata[] = [];

  for (const spec of specs) {
    const computed = computeCalendarStatisticsFromDailyRows(spec.rows, { includeFeb29: true });
    const compiled: CompiledDataset = {
      metadata: {
        ...spec.meta,
        coverageStart: computed.coverageStart,
        coverageEnd: computed.coverageEnd,
        totalBirths: computed.totalBirths,
      },
      calendarStats: computed.calendarStats,
      weekdayStats: computed.weekdayStats,
      monthStats: computed.monthStats,
      dailyRecords: computed.dailyRecords,
    };

    fs.writeFileSync(
      path.join(outDir, `${spec.meta.slug}.json`),
      JSON.stringify(compiled)
    );
    catalog.push(compiled.metadata);
    console.log(
      `Built ${spec.meta.slug}: ${computed.totalBirths.toLocaleString("en-US")} births, ${computed.coverageStart} -> ${computed.coverageEnd}, ${computed.calendarStats.length} calendar days`
    );
  }

  fs.writeFileSync(path.join(outDir, "catalog.json"), JSON.stringify(catalog, null, 2));
}

main();
