import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { getAdminOverviewAnalytics } from "@/lib/storage/data-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const overview = await getAdminOverviewAnalytics();
  return NextResponse.json(overview);
}
