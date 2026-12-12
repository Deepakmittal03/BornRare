import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { listSubmissions, logAdminAudit, toSheetRow } from "@/lib/storage/data-store";
import { REQUIRED_SHEET_HEADERS } from "@/lib/google-sheets";
import { neutralizeSpreadsheetFormula } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const format = (req.nextUrl.searchParams.get("format") || "xlsx").toLowerCase();
  const country = req.nextUrl.searchParams.get("country") || undefined;
  const fromDate = req.nextUrl.searchParams.get("from") || undefined;
  const toDate = req.nextUrl.searchParams.get("to") || undefined;

  const { items } = await listSubmissions({
    countryCode: country,
    page: 1,
    pageSize: 5000,
  });

  const filtered = items.filter((item) => {
    const day = item.createdAt.slice(0, 10);
    if (fromDate && day < fromDate) return false;
    if (toDate && day > toDate) return false;
    return true;
  });

  const rows = filtered.map((sub) => {
    const r = toSheetRow(sub);
    return [
      neutralizeSpreadsheetFormula(r.submissionId),
      neutralizeSpreadsheetFormula(r.submissionTimestamp),
      neutralizeSpreadsheetFormula(r.name),
      neutralizeSpreadsheetFormula(r.dateOfBirth),
      neutralizeSpreadsheetFormula(r.country),
      neutralizeSpreadsheetFormula(r.countryCode),
      r.ageAtSubmission,
      r.birthMonth,
      r.birthDay,
      r.birthYear,
      neutralizeSpreadsheetFormula(r.birthdayWeekday),
      r.rarityScore ?? "",
      r.rarityPercentile ?? "",
      r.birthdayFrequency ?? "",
      neutralizeSpreadsheetFormula(r.rarityBadge ?? ""),
      neutralizeSpreadsheetFormula(r.datasetId ?? ""),
      neutralizeSpreadsheetFormula(r.datasetScope ?? ""),
      neutralizeSpreadsheetFormula(r.generation),
      neutralizeSpreadsheetFormula(r.selectedTheme),
      neutralizeSpreadsheetFormula(r.referralSource ?? ""),
      r.storageConsent ? "TRUE" : "FALSE",
      neutralizeSpreadsheetFormula(r.consentTimestamp),
      r.shareActionCount,
    ];
  });

  await logAdminAudit({
    adminEmail: session.email,
    action: `export_${format}`,
    resourceType: "submissions",
    resourceId: `count:${rows.length}`,
  });

  const sheetData = [[...REQUIRED_SHEET_HEADERS], ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "User Submissions");

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="bornrare-submissions-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="bornrare-submissions-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
