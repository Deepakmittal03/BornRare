import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseAnonClient, getSupabaseServiceClient, isSupabaseConfigured } from "./server";

const ADMIN_COOKIE_NAME = "bornrare_admin_session";

export interface AdminSession {
  adminId: string;
  email: string;
  role: "super_admin" | "admin" | "analyst";
  mode: "supabase" | "local-dev";
}

function getSessionSecret(): string {
  return (
    process.env.CRON_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "bornrare-local-dev-session-secret"
  );
}

export function signSessionCookie(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionCookie(raw: string | undefined): AdminSession | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as AdminSession;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  let raw: string | undefined;
  try {
    const cookieStore = await cookies();
    raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  } catch {
    return null;
  }
  if (!raw) return null;

  if (isSupabaseConfigured()) {
    const supabaseAnon = getSupabaseAnonClient();
    const supabaseService = getSupabaseServiceClient();
    if (!supabaseAnon || !supabaseService) return null;

    const { data: userData, error } = await supabaseAnon.auth.getUser(raw);
    if (error || !userData.user) {
      return null;
    }

    const { data: profile } = await supabaseService
      .from("admin_profiles")
      .select("id, email, role")
      .eq("auth_user_id", userData.user.id)
      .maybeSingle();

    if (!profile) {
      // Fallback check against configured ADMIN_EMAIL
      if (
        process.env.ADMIN_EMAIL &&
        userData.user.email?.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()
      ) {
        return {
          adminId: userData.user.id,
          email: userData.user.email,
          role: "super_admin",
          mode: "supabase",
        };
      }
      return null;
    }

    return {
      adminId: profile.id,
      email: profile.email,
      role: profile.role,
      mode: "supabase",
    };
  }

  return verifySessionCookie(raw);
}

export function getAdminCookieName(): string {
  return ADMIN_COOKIE_NAME;
}

export function isLocalAdminEnabled(): boolean {
  return (
    !isSupabaseConfigured() &&
    (process.env.NODE_ENV !== "production" || process.env.LOCAL_DEV_MODE === "true")
  );
}
