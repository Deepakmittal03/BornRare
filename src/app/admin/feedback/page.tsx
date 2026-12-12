"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { GlassCard } from "@/components/ui/primitives";

interface FeedbackItem {
  id: string;
  category: string;
  message: string;
  optionalEmail: string | null;
  status: string;
  createdAt: string;
}

interface AuditItem {
  id: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

export default function AdminFeedbackPage() {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [logs, setLogs] = useState<AuditItem[]>([]);

  useEffect(() => {
    fetch("/api/admin/feedback")
      .then((r) => r.json())
      .then((d) => setFeedback(d.items ?? []))
      .catch(() => {});
    fetch("/api/admin/audit")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <GlassCard className="space-y-3">
          <h1 className="font-display text-2xl font-bold">User Feedback &amp; Reports</h1>
          {feedback.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No feedback entries yet.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {feedback.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5"
                >
                  <div className="flex justify-between font-semibold">
                    <span className="uppercase text-[#22D3EE]">{f.category}</span>
                    <span className="text-[var(--text-secondary)]">
                      {new Date(f.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm">{f.message}</p>
                  {f.optionalEmail && (
                    <p className="mt-1 text-[var(--text-secondary)]">Reply to: {f.optionalEmail}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-3">
          <h2 className="font-display text-xl font-bold">Admin Audit Logs</h2>
          <div className="space-y-2 text-xs">
            {logs.length === 0 ? (
              <p className="text-[var(--text-secondary)]">No audit logs recorded yet.</p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                >
                  <span>
                    <strong className="text-[#8B5CF6]">{l.action}</strong> ({l.resourceType}
                    {l.resourceId ? `: ${l.resourceId}` : ""}) by {l.adminEmail}
                  </span>
                  <span className="font-mono text-[var(--text-secondary)]">
                    {new Date(l.createdAt).toLocaleString()}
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
