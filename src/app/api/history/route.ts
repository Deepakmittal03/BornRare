import { NextRequest, NextResponse } from "next/server";
import { fetchOnThisDayHistory } from "@/lib/history/wikimedia";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`history:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const month = Number(req.nextUrl.searchParams.get("month"));
  const day = Number(req.nextUrl.searchParams.get("day"));

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return NextResponse.json({ error: "Invalid month (1-12)." }, { status: 400 });
  }
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return NextResponse.json({ error: "Invalid day (1-31)." }, { status: 400 });
  }

  const result = await fetchOnThisDayHistory(month, day);
  return NextResponse.json(result);
}
