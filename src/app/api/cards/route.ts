import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CreateShareCardSchema } from "@/lib/validation/schemas";
import {
  checkRateLimit,
  generateOpaqueToken,
  getClientIp,
  hashSecretToken,
} from "@/lib/security";
import {
  createShareCard,
  getPlatformSettings,
  recordAnalyticsEvent,
} from "@/lib/storage/data-store";
import type { PublicCardPayload } from "@/types/bornrare";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`cards:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateShareCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid card payload." },
      { status: 400 }
    );
  }

  const settings = await getPlatformSettings();
  const expiryDays = settings.shareCardExpiryDays || 30;
  const expiresAt = new Date(Date.now() + expiryDays * 86_400_000).toISOString();

  const shareToken = generateOpaqueToken(16);
  const deletionToken = generateOpaqueToken(24);
  const deletionTokenHash = hashSecretToken(deletionToken);

  const payload = parsed.data.approvedPublicPayload as PublicCardPayload;
  // Enforce privacy flags cleanly before persisting public payload
  const sanitizedPayload: PublicCardPayload = {
    ...payload,
    displayName: payload.showName ? payload.displayName : "Cosmic Voyager",
    countryCode: payload.showCountry ? payload.countryCode : null,
    countryName: payload.showCountry ? payload.countryName : null,
    countryFlag: payload.showCountry ? payload.countryFlag : null,
    ageYears: payload.hideAge ? undefined : payload.ageYears,
  };

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  const imageUrl = `${baseUrl}/api/cards/${shareToken}/image`;

  const card = await createShareCard({
    id: crypto.randomUUID(),
    shareToken,
    submissionId: parsed.data.submissionId ?? null,
    approvedPublicPayload: sanitizedPayload,
    theme: parsed.data.theme,
    imageUrl,
    deletionTokenHash,
    expiresAt,
    revokedAt: null,
    createdAt: new Date().toISOString(),
  });

  await recordAnalyticsEvent({
    anonymousSessionId: card.id,
    eventType: "card_downloaded",
    countryCode: sanitizedPayload.countryCode,
    platform: "web",
    eventMetadata: { theme: parsed.data.theme },
  });

  return NextResponse.json(
    {
      shareToken: card.shareToken,
      shareUrl: `${baseUrl}/share/${card.shareToken}`,
      imageUrl: card.imageUrl,
      deletionToken,
      expiresAt: card.expiresAt,
    },
    { status: 201 }
  );
}
