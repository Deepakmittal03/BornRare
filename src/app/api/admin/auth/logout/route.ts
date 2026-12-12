import { NextResponse } from "next/server";
import { getAdminCookieName } from "@/lib/supabase/admin-auth";

export async function POST() {
  const res = NextResponse.json({ loggedOut: true });
  res.cookies.set(getAdminCookieName(), "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
