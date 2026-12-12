"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, GlassCard, Input } from "@/components/ui/primitives";

export default function AdminSettingsPage() {
  const [dataRetentionDays, setDataRetentionDays] = useState(365);
  const [shareCardExpiryDays, setShareCardExpiryDays] = useState(30);
  const [leaderboardAutoApprove, setLeaderboardAutoApprove] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setDataRetentionDays(d.settings.dataRetentionDays);
          setShareCardExpiryDays(d.settings.shareCardExpiryDays);
          setLeaderboardAutoApprove(d.settings.leaderboardAutoApprove);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const resp = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataRetentionDays: Number(dataRetentionDays),
        shareCardExpiryDays: Number(shareCardExpiryDays),
        leaderboardAutoApprove,
      }),
    });
    if (resp.ok) setSaved(true);
  };

  return (
    <AdminShell>
      <GlassCard className="max-w-xl space-y-5">
        <h1 className="font-display text-2xl font-bold">Platform Retention &amp; Moderation</h1>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="retentionDays" className="text-xs font-medium">
              Data Retention Period (days)
            </label>
            <Input
              id="retentionDays"
              type="number"
              min={1}
              max={3650}
              value={dataRetentionDays}
              onChange={(e) => setDataRetentionDays(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="expiryDays" className="text-xs font-medium">
              Public Share Card Expiry (days)
            </label>
            <Input
              id="expiryDays"
              type="number"
              min={1}
              max={365}
              value={shareCardExpiryDays}
              onChange={(e) => setShareCardExpiryDays(Number(e.target.value))}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={leaderboardAutoApprove}
              onChange={(e) => setLeaderboardAutoApprove(e.target.checked)}
              className="accent-[#8B5CF6]"
            />
            <span>Auto-approve opt-in Community Leaderboard entries</span>
          </label>

          {saved && <p className="text-xs text-[#22C55E]">Platform settings saved.</p>}

          <Button type="submit">Save Settings</Button>
        </form>
      </GlassCard>
    </AdminShell>
  );
}
