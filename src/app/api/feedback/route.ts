import { NextRequest, NextResponse } from "next/server";
import { FeedbackSchema } from "@/lib/validation/schemas";
import { createFeedback } from "@/lib/storage/data-store";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`feedback:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid feedback input." },
      { status: 400 }
    );
  }

  const created = await createFeedback({
    category: parsed.data.category,
    message: parsed.data.message,
    optionalEmail: parsed.data.optionalEmail || null,
  });

  return NextResponse.json({ id: created.id, status: created.status }, { status: 201 });
}
