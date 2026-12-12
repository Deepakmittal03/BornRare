"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Database,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/submissions", label: "Submissions", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/datasets", label: "Datasets", icon: Database },
  { href: "/admin/sheets", label: "Google Sheets", icon: FileSpreadsheet },
  { href: "/admin/feedback", label: "Feedback & Audit", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((r) => {
        if (!r.ok) {
          router.replace("/admin/login");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.admin?.email) setAdminEmail(d.admin.email);
      })
      .finally(() => setChecking(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (checking) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-[var(--text-secondary)]">
        Verifying administrator session...
      </div>
    );
  }

  if (!adminEmail) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-[#22D3EE]" />
          <div>
            <p className="font-display text-base font-bold">BornRare Admin Console</p>
            <p className="text-xs text-[var(--text-secondary)]">Signed in as {adminEmail}</p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={handleLogout}>
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="glass-card flex flex-wrap gap-1.5 p-3 lg:flex-col">
            {ADMIN_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#8B5CF6]/20 text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <item.icon className="h-4 w-4 text-[#22D3EE]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="space-y-6 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
