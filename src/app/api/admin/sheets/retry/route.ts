import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { logAdminAudit, retryPendingSheetJobs } from "@/lib/storage/data-store";
import { isGoogleSheetsConfigured } from "@/lib/google-sheets";

async function handleRetry(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isCronAuthorized =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  const session = isCronAuthorized ? null : await getAdminSession();
  if (!isCronAuthorized && !session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isGoogleSheetsConfigured()) {
    return NextResponse.json(
      {
        error:
          "Google Sheets service account credentials are not configured. Set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY.",
      },
      { status: 400 }
    );
  }

  const result = await retryPendingSheetJobs();
  if (session) {
    await logAdminAudit({
      adminEmail: session.email,
      action: "retry_sheets_sync",
      resourceType: "sheets",
      resourceId: `synced:${result.synced},failed:${result.failed}`,
    });
  }

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  return handleRetry(req);
}

export async function GET(req: NextRequest) {
  // Vercel Cron invokes GET requests
  return handleRetry(req);
}
