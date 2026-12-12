import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og";
import { getShareCardByToken } from "@/lib/storage/data-store";
import { renderOgCardElement } from "@/lib/card-generator/og-card";

/**
 * Server-side 1200x630 PNG card renderer (via next/og ImageResponse)
 * so X/Twitter, LinkedIn, WhatsApp, Telegram, and Facebook render rich image previews.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const card = await getShareCardByToken(token);
  if (!card) {
    return NextResponse.json({ error: "Card not found or expired." }, { status: 404 });
  }

  return new ImageResponse(renderOgCardElement(card.approvedPublicPayload), {
    width: 1200,
    height: 630,
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
