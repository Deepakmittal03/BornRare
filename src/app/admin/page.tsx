"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { GlassCard, Skeleton } from "@/components/ui/primitives";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface OverviewData {
  summary: {
    totalConsentingSubmissions: number;
    totalCardsGenerated: number;
    countriesRepresented: number;
    totalShareActions: number;
    mostPopularTheme: string;
    averageRarityScore: number | null;
    openFeedbackCount: number;
    sheetsConfigured: boolean;
    pendingSyncJobs: number;
    failedSyncJobs: number;
    syncedJobs: number;
    lastSyncedAt: string | null;
  };
  charts: {
    dailyTrend: Array<{ date: string; count: number }>;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {});
  }, []);

  return (
    <AdminShell>
      {!data ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Consenting Submissions", String(data.summary.totalConsentingSubmissions)],
              ["Share Cards Created", String(data.summary.totalCardsGenerated)],
              ["Countries Represented", String(data.summary.countriesRepresented)],
              ["Share Button Clicks", String(data.summary.totalShareActions)],
              ["Avg Rarity Score", data.summary.averageRarityScore !== null ? `${data.summary.averageRarityScore}/100` : "N/A"],
              ["Top Card Theme", data.summary.mostPopularTheme],
              ["Sheets Pending / Failed", `${data.summary.pendingSyncJobs} / ${data.summary.failedSyncJobs}`],
              ["Open Feedback", String(data.summary.openFeedbackCount)],
            ].map(([label, val]) => (
              <GlassCard key={label} className="p-4">
                <p className="text-xs text-[var(--text-secondary)]">{label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#22D3EE]">{val}</p>
              </GlassCard>
            ))}
          </div>

          <GlassCard>
            <h2 className="mb-4 font-display text-lg font-bold">
              Daily Consenting Submissions Trend
            </h2>
            {data.charts.dailyTrend.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                No consenting submissions recorded yet.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.charts.dailyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#17172B",
                        borderColor: "#292940",
                        borderRadius: "12px",
                      }}
                    />
                    <Line type="monotone" dataKey="count" stroke="#8B5CF6" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </AdminShell>
  );
}
