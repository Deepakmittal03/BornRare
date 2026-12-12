import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { listSheetSyncJobs } from "@/lib/storage/data-store";
import { isGoogleSheetsConfigured } from "@/lib/google-sheets";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jobs = await listSheetSyncJobs();
  const configured = isGoogleSheetsConfigured();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

  return NextResponse.json({
    configured,
    tabName: process.env.GOOGLE_SHEETS_TAB_NAME || "User Submissions",
    spreadsheetUrl:
      configured && spreadsheetId
        ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}`
        : null,
    summary: {
      total: jobs.length,
      synced: jobs.filter((j) => j.status === "synced").length,
      pending: jobs.filter((j) => j.status === "pending").length,
      failed: jobs.filter((j) => j.status === "failed").length,
      lastSyncedAt: jobs.find((j) => j.status === "synced")?.syncedAt ?? null,
    },
    jobs,
  });
}
