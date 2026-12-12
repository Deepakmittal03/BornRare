import { NextRequest, NextResponse } from "next/server";
import { AnalyticsEventSchema } from "@/lib/validation/schemas";
import { recordAnalyticsEvent } from "@/lib/storage/data-store";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`events:${ip}`, 100, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = AnalyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  await recordAnalyticsEvent({
    anonymousSessionId: parsed.data.anonymousSessionId,
    eventType: parsed.data.eventType,
    countryCode: parsed.data.countryCode ?? null,
    platform: parsed.data.platform ?? null,
    eventMetadata: parsed.data.eventMetadata ?? {},
  });

  return NextResponse.json({ recorded: true }, { status: 201 });
}
