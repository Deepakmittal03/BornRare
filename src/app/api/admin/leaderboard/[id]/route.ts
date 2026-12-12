import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { logAdminAudit, moderateLeaderboardEntry } from "@/lib/storage/data-store";

const ModerateSchema = z.object({
  status: z.enum(["approved", "flagged", "hidden"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = ModerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid moderation status." }, { status: 400 });
  }

  const ok = await moderateLeaderboardEntry(id, parsed.data.status);
  if (!ok) {
    return NextResponse.json({ error: "Leaderboard entry not found." }, { status: 404 });
  }

  await logAdminAudit({
    adminEmail: session.email,
    action: `moderate_leaderboard_${parsed.data.status}`,
    resourceType: "leaderboard",
    resourceId: id,
  });

  return NextResponse.json({ updated: true, status: parsed.data.status });
}
