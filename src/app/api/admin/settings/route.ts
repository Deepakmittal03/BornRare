import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import {
  getPlatformSettings,
  logAdminAudit,
  updatePlatformSettings,
} from "@/lib/storage/data-store";

const SettingsSchema = z.object({
  dataRetentionDays: z.number().int().min(1).max(3650).optional(),
  shareCardExpiryDays: z.number().int().min(1).max(365).optional(),
  leaderboardAutoApprove: z.boolean().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getPlatformSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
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

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings values." }, { status: 400 });
  }

  const updated = await updatePlatformSettings(parsed.data);
  await logAdminAudit({
    adminEmail: session.email,
    action: "update_platform_settings",
    resourceType: "settings",
    resourceId: "general",
  });

  return NextResponse.json({ settings: updated });
}
