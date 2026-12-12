"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Flag, Search, Trophy, Users } from "lucide-react";
import { Button, GlassCard, Input, RarityBadgePill, Skeleton } from "@/components/ui/primitives";
import type { DatasetMetadata, RarityBadge } from "@/types/bornrare";
import { MONTH_NAMES } from "@/lib/date-utils";

interface StatEntry {
  month: number;
  day: number;
  label: string;
  normalizedFrequency: number;
  rarityRank: number;
  rarityScore: number;
  badge: RarityBadge;
}

interface CommunityEntry {
  id: string;
  publicDisplayName: string;
  publicCountry: string | null;
  countryCode: string | null;
  calendarLabel: string;
  rarityScore: number;
  rarityBadge: RarityBadge;
  createdAt: string;
}

export function LeaderboardView() {
  const [tab, setTab] = useState<"statistical" | "community">("statistical");
  const [datasets, setDatasets] = useState<DatasetMetadata[]>([]);
  const [datasetSlug, setDatasetSlug] = useState("");
  const [monthFilter, setMonthFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [rarest, setRarest] = useState<StatEntry[]>([]);
  const [mostCommon, setMostCommon] = useState<StatEntry[]>([]);
  const [community, setCommunity] = useState<{ items: CommunityEntry[]; total: number }>({
    items: [],
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/datasets")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.datasets) && d.datasets.length > 0) {
          setDatasets(d.datasets);
          const def = d.datasets.find((x: DatasetMetadata) => x.isDefaultReference) ?? d.datasets[0];
          setDatasetSlug(def.slug);
        }
      })
      .catch(() => {});
  }, []);

  const loadLeaderboard = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (datasetSlug) qs.set("dataset", datasetSlug);
    if (monthFilter) qs.set("month", monthFilter);
    if (search.trim()) qs.set("search", search.trim());
    qs.set("page", String(page));

    fetch(`/api/leaderboard?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setRarest(d.statistical?.rarest ?? []);
        setMostCommon(d.statistical?.mostCommon ?? []);
        setCommunity(d.community ?? { items: [], total: 0 });
      })
      .finally(() => setLoading(false));
  }, [datasetSlug, monthFilter, search, page]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const handleReport = async (entryId: string) => {
    const resp = await fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "report", entryId }),
    });
    if (resp.ok) {
      setReportNotice("Entry flagged for moderator review. Thank you.");
      loadLeaderboard();
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
            Rankings &amp; Community
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            BornRare Leaderboards
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Compare the rarest and most common calendar dates from verified datasets alongside
            opt-in community entries.
          </p>
        </div>

        <div className="flex gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
          <button
            type="button"
            onClick={() => setTab("statistical")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "statistical"
                ? "bg-[#8B5CF6] text-white"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Statistical Rankings
          </button>
          <button
            type="button"
            onClick={() => setTab("community")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "community"
                ? "bg-[#8B5CF6] text-white"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Community Opt-In
          </button>
        </div>
      </div>

      {tab === "statistical" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <select
              aria-label="Filter by dataset"
              value={datasetSlug}
              onChange={(e) => setDatasetSlug(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-xs"
            >
              {datasets.map((ds) => (
                <option key={ds.slug} value={ds.slug}>
                  {ds.datasetName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-xs"
            >
              <option value="">All 12 Months</option>
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={String(idx + 1)}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <GlassCard>
                <h2 className="mb-4 font-display text-xl font-bold text-[#FBBF24]">
                  Top 10 Rarest Birthdays
                </h2>
                <div className="space-y-2.5">
                  {rarest.map((item) => (
                    <div
                      key={`${item.month}-${item.day}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#FBBF24]">
                          #{item.rarityRank}
                        </span>
                        <div>
                          <p className="font-display font-semibold">{item.label}</p>
                          <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {item.normalizedFrequency.toFixed(4)}% normalized freq.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold">{item.rarityScore}/100</span>
                        <RarityBadgePill badge={item.badge} />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="mb-4 font-display text-xl font-bold text-[#22D3EE]">
                  Top 10 Most Common Birthdays
                </h2>
                <div className="space-y-2.5">
                  {mostCommon.map((item) => (
                    <div
                      key={`${item.month}-${item.day}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#22D3EE]">
                          #{item.rarityRank}
                        </span>
                        <div>
                          <p className="font-display font-semibold">{item.label}</p>
                          <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {item.normalizedFrequency.toFixed(4)}% normalized freq.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold">{item.rarityScore}/100</span>
                        <RarityBadgePill badge={item.badge} />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      ) : (
        <GlassCard className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-secondary)]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search opt-in display names..."
                className="pl-9"
              />
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Only consenting opt-in users appear here. Full dates of birth are never published.
            </p>
          </div>

          {reportNotice && (
            <p className="text-xs text-[#22D3EE]" role="status">
              {reportNotice}
            </p>
          )}

          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : community.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-10 text-center">
              <p className="font-display text-lg font-semibold">
                No opt-in community entries yet
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                BornRare never fabricates leaderboard rankings. Opt in when analyzing your birthday
                to claim a real spot!
              </p>
              <Link href="/discover" className="mt-4 inline-block">
                <Button size="sm">Discover &amp; Opt In</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {community.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#8B5CF6]">
                      #{(page - 1) * 20 + idx + 1}
                    </span>
                    <div>
                      <p className="font-display font-semibold">{item.publicDisplayName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.calendarLabel}
                        {item.publicCountry ? ` • ${item.publicCountry}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold">{item.rarityScore}/100</span>
                    <RarityBadgePill badge={item.rarityBadge} />
                    <button
                      type="button"
                      onClick={() => handleReport(item.id)}
                      title="Report abusive entry"
                      aria-label={`Report ${item.publicDisplayName}`}
                      className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[#EF4444]"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}
    </div>
  );
}
