import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAnonClient, getSupabaseServiceClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  getAdminCookieName,
  isLocalAdminEnabled,
  signSessionCookie,
} from "@/lib/supabase/admin-auth";
import { logAdminAudit } from "@/lib/storage/data-store";
import { checkRateLimit, getClientIp } from "@/lib/security";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin-login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many login attempts." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email and password are required." }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const anon = getSupabaseAnonClient();
    const service = getSupabaseServiceClient();
    if (!anon || !service) {
      return NextResponse.json({ error: "Supabase auth client unavailable." }, { status: 500 });
    }

    const { data, error } = await anon.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.session || !data.user) {
      return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
    }

    const { data: profile } = await service
      .from("admin_profiles")
      .select("id, role")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();

    const isConfiguredAdminEmail =
      process.env.ADMIN_EMAIL &&
      data.user.email?.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();

    if (!profile && !isConfiguredAdminEmail) {
      return NextResponse.json({ error: "Account is not authorized for admin access." }, { status: 403 });
    }

    await logAdminAudit({
      adminEmail: data.user.email ?? parsed.data.email,
      action: "admin_login",
      resourceType: "auth",
      resourceId: data.user.id,
    });

    const res = NextResponse.json({
      authenticated: true,
      email: data.user.email,
      role: profile?.role ?? "super_admin",
    });
    res.cookies.set(getAdminCookieName(), data.session.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  }

  // Local development mode when Supabase is not configured
  if (!isLocalAdminEnabled()) {
    return NextResponse.json(
      { error: "Supabase authentication must be configured in production." },
      { status: 503 }
    );
  }

  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.LOCAL_ADMIN_PASSWORD;

  if (
    !expectedEmail ||
    !expectedPassword ||
    parsed.data.email.toLowerCase() !== expectedEmail ||
    parsed.data.password !== expectedPassword
  ) {
    return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
  }

  const signed = signSessionCookie({
    adminId: "local-admin",
    email: expectedEmail,
    role: "super_admin",
    mode: "local-dev",
  });

  await logAdminAudit({
    adminEmail: expectedEmail,
    action: "admin_login_local_dev",
    resourceType: "auth",
    resourceId: "local-admin",
  });

  const res = NextResponse.json({
    authenticated: true,
    email: expectedEmail,
    role: "super_admin",
    mode: "local-dev",
  });
  res.cookies.set(getAdminCookieName(), signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
