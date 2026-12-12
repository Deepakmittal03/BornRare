import { NextRequest, NextResponse } from "next/server";
import { getShareCardByToken, revokeShareCard } from "@/lib/storage/data-store";
import { hashSecretToken } from "@/lib/security";
import { getAdminSession } from "@/lib/supabase/admin-auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const card = await getShareCardByToken(token);
  if (!card) {
    return NextResponse.json(
      { error: "This share card does not exist, has expired, or has been revoked." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    shareToken: card.shareToken,
    theme: card.theme,
    payload: card.approvedPublicPayload,
    expiresAt: card.expiresAt,
    createdAt: card.createdAt,
  });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const admin = await getAdminSession();
  const authHeader = req.headers.get("authorization");
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  let bodyToken: string | null = null;
  try {
    const body = (await req.json()) as { deletionToken?: string };
    bodyToken = body.deletionToken ?? null;
  } catch {
    // optional JSON body
  }

  const rawDeletionToken = bearer || bodyToken;
  if (!admin && !rawDeletionToken) {
    return NextResponse.json(
      { error: "Authorization or deletion token is required to revoke a share card." },
      { status: 401 }
    );
  }

  const ok = await revokeShareCard(
    token,
    rawDeletionToken ? hashSecretToken(rawDeletionToken) : undefined,
    Boolean(admin)
  );

  if (!ok) {
    return NextResponse.json(
      { error: "Unable to revoke card. Check token or card status." },
      { status: 404 }
    );
  }

  return NextResponse.json({ revoked: true });
}
