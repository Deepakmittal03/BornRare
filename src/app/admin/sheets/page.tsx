"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, GlassCard } from "@/components/ui/primitives";

interface SheetsStatusPayload {
  configured: boolean;
  tabName: string;
  spreadsheetUrl: string | null;
  summary: {
    total: number;
    synced: number;
    pending: number;
    failed: number;
    lastSyncedAt: string | null;
  };
  jobs: Array<{
    id: string;
    submissionId: string;
    operation: string;
    status: string;
    attemptCount: number;
    lastError: string | null;
    createdAt: string;
  }>;
}

export default function AdminSheetsPage() {
  const [data, setData] = useState<SheetsStatusPayload | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/sheets/status")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    setMsg(null);
    const resp = await fetch("/api/admin/sheets/retry", { method: "POST" });
    const d = await resp.json();
    if (!resp.ok) {
      setMsg(d.error || "Retry failed.");
    } else {
      setMsg(`Retried ${d.attempted} job(s): ${d.synced} synced, ${d.failed} failed.`);
      load();
    }
    setRetrying(false);
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold">Google Sheets Synchronization</h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Target Worksheet: <strong>{data?.tabName ?? "User Submissions"}</strong> • Status:{" "}
                <span className={data?.configured ? "text-[#22C55E]" : "text-amber-300"}>
                  {data?.configured ? "Service Account Configured" : "Pending Credentials"}
                </span>
              </p>
            </div>

            <div className="flex gap-2">
              {data?.spreadsheetUrl && (
                <a href={data.spreadsheetUrl} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Sheet
                  </Button>
                </a>
              )}
              <Button size="sm" onClick={handleRetry} disabled={retrying}>
                <RefreshCw className="h-3.5 w-3.5" />
                {retrying ? "Retrying..." : "Retry Pending/Failed"}
              </Button>
            </div>
          </div>

          {msg && <p className="text-xs text-[#22D3EE]">{msg}</p>}

          {data && (
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <p className="text-xs text-[var(--text-secondary)]">Synced</p>
                <p className="font-mono text-2xl font-bold text-[#22C55E]">{data.summary.synced}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <p className="text-xs text-[var(--text-secondary)]">Pending</p>
                <p className="font-mono text-2xl font-bold text-[#FBBF24]">{data.summary.pending}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <p className="text-xs text-[var(--text-secondary)]">Failed</p>
                <p className="font-mono text-2xl font-bold text-[#EF4444]">{data.summary.failed}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <p className="text-xs text-[var(--text-secondary)]">Last Sync</p>
                <p className="font-mono text-xs font-semibold">
                  {data.summary.lastSyncedAt
                    ? new Date(data.summary.lastSyncedAt).toLocaleString()
                    : "Never"}
                </p>
              </div>
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 font-display text-lg font-bold">Sync Job Log</h2>
          <div className="space-y-2 text-xs">
            {!data || data.jobs.length === 0 ? (
              <p className="text-[var(--text-secondary)]">No Google Sheets sync jobs queued yet.</p>
            ) : (
              data.jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-mono font-semibold">{job.submissionId}</p>
                    <p className="text-[var(--text-secondary)]">
                      {job.operation} • Attempts: {job.attemptCount}
                      {job.lastError ? ` • ${job.lastError}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold uppercase ${
                      job.status === "synced"
                        ? "bg-[#22C55E]/15 text-[#22C55E]"
                        : job.status === "failed"
                          ? "bg-[#EF4444]/15 text-[#EF4444]"
                          : "bg-amber-400/15 text-amber-300"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </AdminShell>
  );
}
