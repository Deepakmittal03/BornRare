import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { listAdminAuditLogs } from "@/lib/storage/data-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const logs = await listAdminAuditLogs();
  return NextResponse.json({ logs });
}
