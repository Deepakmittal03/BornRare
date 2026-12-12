"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, GlassCard, Input, RarityBadgePill } from "@/components/ui/primitives";
import { MONTH_NAMES } from "@/lib/date-utils";
import type { RarityBadge } from "@/types/bornrare";

interface SubmissionItem {
  id: string;
  displayName: string;
  dateOfBirth: string;
  countryCode: string;
  countryName: string;
  rarityScore: number | null;
  rarityBadge: RarityBadge | null;
  selectedTheme: string;
  consentTimestamp: string;
  createdAt: string;
}

export default function AdminSubmissionsPage() {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [badge, setBadge] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), pageSize: "20" });
    if (search.trim()) qs.set("search", search.trim());
    if (month) qs.set("month", month);
    if (badge) qs.set("badge", badge);

    fetch(`/api/admin/submissions?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items ?? []);
        setTotal(d.total ?? 0);
      })
      .catch(() => {});
  }, [page, search, month, badge]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    const resp = await fetch(`/api/admin/submissions/${id}`, { method: "DELETE" });
    if (resp.ok) load();
  };

  return (
    <AdminShell>
      <GlassCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">Consenting Submissions</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Total stored with explicit consent: {total}
            </p>
          </div>

          <div className="flex gap-2">
            <a href="/api/admin/export?format=xlsx">
              <Button size="sm" variant="secondary">
                <Download className="h-3.5 w-3.5" />
                Export XLSX
              </Button>
            </a>
            <a href="/api/admin/export?format=csv">
              <Button size="sm" variant="outline">
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
            </a>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-secondary)]" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search display name..."
              className="pl-9"
            />
          </div>

          <select
            aria-label="Filter by birth month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
          >
            <option value="">All Birth Months</option>
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={String(idx + 1)}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by rarity badge"
            value={badge}
            onChange={(e) => {
              setBadge(e.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
          >
            <option value="">All Rarity Badges</option>
            {["Common", "Uncommon", "Rare", "Epic", "Ultra Rare", "Legendary"].map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-3 pr-3">Name</th>
                <th className="py-3 pr-3">Date of Birth</th>
                <th className="py-3 pr-3">Country</th>
                <th className="py-3 pr-3">Score</th>
                <th className="py-3 pr-3">Consent Timestamp</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]/50">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--text-secondary)]">
                    No matching consenting submissions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 font-medium">{item.displayName}</td>
                    <td className="py-3 pr-3 font-mono">{item.dateOfBirth}</td>
                    <td className="py-3 pr-3">
                      {item.countryName} ({item.countryCode})
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold">{item.rarityScore ?? "N/A"}</span>
                        <RarityBadgePill badge={item.rarityBadge} />
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[var(--text-secondary)]">
                      {new Date(item.consentTimestamp).toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.displayName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </AdminShell>
  );
}
