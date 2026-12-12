"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import { Button, GlassCard, Input } from "@/components/ui/primitives";

export default function DeleteDataPage() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    deletedSubmissions: number;
    revokedShareCards: number;
    sheetRowsDeleted: number;
    backupNote: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (token.trim().length < 16) {
      setError("Please enter your full deletion token.");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch("/api/privacy/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deletionToken: token.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Unable to process deletion request.");
        return;
      }
      setResult(data);
      setToken("");
    } catch {
      setError("Network error while processing deletion request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <GlassCard className="space-y-6 p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1 text-xs font-semibold text-[#FCA5A5]">
            <Trash2 className="h-3.5 w-3.5" />
            Right to Erasure
          </div>
          <h1 className="font-display text-3xl font-bold">Delete My BornRare Data</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Enter the one-time deletion token provided when you submitted with consent or created a
            public share card.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="deletionToken" className="text-sm font-medium">
              Deletion Token
            </label>
            <Input
              id="deletionToken"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your deletion token..."
              className="font-mono"
              required
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="space-y-1.5 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4 text-xs text-[#86EFAC]">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Deletion completed
              </p>
              <p>
                Removed {result.deletedSubmissions} submission(s), {result.revokedShareCards}{" "}
                public share card(s), and {result.sheetRowsDeleted} Google Sheet row(s).
              </p>
              <p className="text-[var(--text-secondary)]">{result.backupNote}</p>
            </div>
          )}

          <Button type="submit" variant="danger" disabled={loading} className="w-full">
            {loading ? "Erasing Matching Records..." : "Permanently Delete My Data"}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
