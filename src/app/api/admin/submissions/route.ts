import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { listSubmissions } from "@/lib/storage/data-store";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = req.nextUrl.searchParams;
  const search = params.get("search") || undefined;
  const countryCode = params.get("country") || undefined;
  const birthMonth = params.get("month") ? Number(params.get("month")) : undefined;
  const rarityBadge = params.get("badge") || undefined;
  const page = Number(params.get("page") || 1);
  const pageSize = Number(params.get("pageSize") || 25);

  const result = await listSubmissions({
    search,
    countryCode,
    birthMonth,
    rarityBadge,
    page,
    pageSize,
  });

  // Never send deletionTokenHash to UI
  const safeItems = result.items.map(({ deletionTokenHash: _h, ...rest }) => rest);

  return NextResponse.json({
    items: safeItems,
    total: result.total,
    page,
    pageSize,
  });
}
