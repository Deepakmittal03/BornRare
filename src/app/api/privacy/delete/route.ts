import { NextRequest, NextResponse } from "next/server";
import { DeletionRequestSchema } from "@/lib/validation/schemas";
import { deleteDataByTokenHash } from "@/lib/storage/data-store";
import { checkRateLimit, getClientIp, hashSecretToken } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`delete:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = DeletionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid deletion token." },
      { status: 400 }
    );
  }

  const tokenHash = hashSecretToken(parsed.data.deletionToken.trim());
  const result = await deleteDataByTokenHash(tokenHash);

  return NextResponse.json({
    success: true,
    ...result,
    backupNote:
      "Active database rows, Google Sheets rows, and public share cards matching your token have been removed. Encrypted automated backups rotate according to the configured retention schedule.",
  });
}
