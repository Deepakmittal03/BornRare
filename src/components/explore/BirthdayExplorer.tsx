"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarDays, Database, Download, Shuffle } from "lucide-react";
import { Button, GlassCard, RarityBadgePill, Skeleton } from "@/components/ui/primitives";
import type { DatasetMetadata, RarityBadge } from "@/types/bornrare";
import { SHORT_MONTH_NAMES, getDaysInMonth } from "@/lib/date-utils";

interface HeatmapDay {
  month: number;
  day: number;
  label: string;
  birthCount: number;
  calendarExposure: number;
  normalizedFrequency: number;
  rawFrequency: number;
  rarityRank: number;
  rarityPercentile: number;
  rarityScore: number;
  rarityBadge: RarityBadge;
  deltaFromAverage: number;
}

interface StatsResponse {
  dataset: DatasetMetadata;
  monthStats: Array<{ month: number; label: string; totalBirths: number; sharePercent: number; dailyAverage: number }>;
  weekdayStats: Array<{ dayOfWeek: number; label: string; totalBirths: number; sharePercent: number }>;
  top10Rarest: Array<HeatmapDay>;
  top10Common: Array<HeatmapDay>;
}

export function BirthdayExplorer() {
  const [datasets, setDatasets] = useState<DatasetMetadata[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [days, setDays] = useState<HeatmapDay[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [avgFreq, setAvgFreq] = useState<number>(0.2732);
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(null);
  const [searchMonth, setSearchMonth] = useState(12);
  const [searchDay, setSearchDay] = useState(25);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/datasets")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.datasets) && d.datasets.length > 0) {
          setDatasets(d.datasets);
          const def = d.datasets.find((x: DatasetMetadata) => x.isDefaultReference) ?? d.datasets[0];
          setSelectedSlug(def.slug);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/statistics/heatmap?dataset=${encodeURIComponent(selectedSlug)}`).then((r) => r.json()),
      fetch(`/api/statistics?dataset=${encodeURIComponent(selectedSlug)}`).then((r) => r.json()),
    ])
      .then(([heat, st]) => {
        if (Array.isArray(heat.days)) {
          setDays(heat.days);
          setAvgFreq(heat.averageFrequency ?? 0.2732);
          const dec25 = heat.days.find((x: HeatmapDay) => x.month === 12 && x.day === 25);
          setSelectedDay(dec25 ?? heat.days[0]);
        }
        if (st.dataset) setStats(st);
      })
      .finally(() => setLoading(false));
  }, [selectedSlug]);

  const dayLookup = useMemo(() => {
    const map = new Map<string, HeatmapDay>();
    for (const d of days) {
      map.set(`${d.month}-${d.day}`, d);
    }
    return map;
  }, [days]);

  const minMaxFreq = useMemo(() => {
    if (days.length === 0) return { min: 0.17, max: 0.31 };
    const freqs = days.map((d) => d.normalizedFrequency);
    return { min: Math.min(...freqs), max: Math.max(...freqs) };
  }, [days]);

  // Cohesive monochromatic indigo-cyan editorial heat scale (rarest highlighted in amber-gold)
  const getCellStyle = (freq: number) => {
    const span = Math.max(0.0001, minMaxFreq.max - minMaxFreq.min);
    const ratio = (freq - minMaxFreq.min) / span; // 0 = rarest, 1 = most common
    if (ratio < 0.12) {
      return "bg-[#FBBF24]/90 text-[#080811] border-[#FBBF24]";
    }
    if (ratio < 0.32) {
      return "bg-[#8B5CF6]/80 text-white border-[#8B5CF6]/60";
    }
    if (ratio < 0.56) {
      return "bg-[#6366F1]/55 text-slate-100 border-[#6366F1]/40";
    }
    if (ratio < 0.78) {
      return "bg-[#3B82F6]/35 text-slate-200 border-[#3B82F6]/30";
    }
    return "bg-[#1E293B] text-slate-300 border-slate-700/70";
  };

  const handleRandomBirthday = () => {
    if (days.length === 0) return;
    const idx = Math.floor(Math.random() * days.length);
    const picked = days[idx];
    setSelectedDay(picked);
    setSearchMonth(picked.month);
    setSearchDay(picked.day);
  };

  const handleDownloadDatasetCsv = () => {
    if (days.length === 0) return;
    const header = "month,day,birth_count,calendar_exposure,normalized_frequency_pct,rarity_rank,rarity_score";
    const rows = days.map(
      (d) =>
        `${d.month},${d.day},${d.birthCount},${d.calendarExposure},${d.normalizedFrequency},${d.rarityRank},${d.rarityScore}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bornrare-${selectedSlug}-aggregated.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-end">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Interactive Birth Dataset Explorer</span>
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Birthday Heatmap &amp; Seasonality
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Inspect exposure-normalized birth frequencies across all 366 calendar days.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select dataset"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-xs text-[var(--text-primary)]"
          >
            {datasets.map((ds) => (
              <option key={ds.slug} value={ds.slug}>
                {ds.datasetName}
              </option>
            ))}
          </select>

          <Button size="sm" variant="secondary" onClick={handleRandomBirthday}>
            <Shuffle className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>Random Date</span>
          </Button>
          <Button size="sm" variant="outline" onClick={handleDownloadDatasetCsv}>
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Inspector + Heatmap */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Inspector */}
        <GlassCard className="space-y-5 lg:col-span-4">
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold">Select Calendar Date</h2>
            <div className="flex gap-2">
              <select
                aria-label="Select month"
                value={searchMonth}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setSearchMonth(m);
                  const found = dayLookup.get(`${m}-${Math.min(searchDay, getDaysInMonth(2024, m))}`);
                  if (found) setSelectedDay(found);
                }}
                className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
              >
                {SHORT_MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select day"
                value={searchDay}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setSearchDay(d);
                  const found = dayLookup.get(`${searchMonth}-${d}`);
                  if (found) setSelectedDay(found);
                }}
                className="h-10 w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm font-mono"
              >
                {Array.from({ length: getDaysInMonth(2024, searchMonth) }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedDay && (
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold leading-none">
                  {selectedDay.label}
                </h3>
                <RarityBadgePill badge={selectedDay.rarityBadge} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                  <p className="text-[11px] leading-none text-[var(--text-secondary)]">Rarity Score</p>
                  <p className="mt-2 font-mono text-xl font-bold leading-none text-[#FBBF24]">
                    {selectedDay.rarityScore}
                    <span className="text-xs font-normal text-[var(--text-secondary)]">/100</span>
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                  <p className="text-[11px] leading-none text-[var(--text-secondary)]">Calendar Rank</p>
                  <p className="mt-2 font-mono text-xl font-bold leading-none">
                    #{selectedDay.rarityRank}
                    <span className="text-xs font-normal text-[var(--text-secondary)]"> / 366</span>
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                  <p className="text-[11px] leading-none text-[var(--text-secondary)]">Normalized Share</p>
                  <p className="mt-2 font-mono text-base font-bold leading-none text-[#22D3EE]">
                    {selectedDay.normalizedFrequency.toFixed(4)}%
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                  <p className="text-[11px] leading-none text-[var(--text-secondary)]">Vs. Mean ({avgFreq.toFixed(3)}%)</p>
                  <p className="mt-2 font-mono text-base font-bold leading-none">
                    {selectedDay.deltaFromAverage >= 0 ? "+" : ""}
                    {selectedDay.deltaFromAverage.toFixed(4)}%
                  </p>
                </div>
              </div>

              <p className="border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                Observed total:{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {selectedDay.birthCount.toLocaleString("en-US")}
                </strong>{" "}
                births across{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {selectedDay.calendarExposure}
                </strong>{" "}
                occurrences.
              </p>
            </div>
          )}
        </GlassCard>

        {/* Right 366-Day Editorial Heatmap */}
        <GlassCard className="overflow-x-auto lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">366-Day Calendar Heatmap</h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] leading-none text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#FBBF24]" /> Rarest
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#8B5CF6]/80" /> Uncommon
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#6366F1]/55" /> Mid
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#3B82F6]/35" /> Common
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#1E293B] border border-slate-700" /> Peak
              </span>
            </div>
          </div>

          {loading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <div className="min-w-[660px] space-y-1.5">
              {SHORT_MONTH_NAMES.map((mName, mIdx) => {
                const m = mIdx + 1;
                const maxD = getDaysInMonth(2024, m);
                return (
                  <div key={mName} className="flex items-center gap-2">
                    <span className="w-8 shrink-0 font-mono text-[11px] font-semibold leading-none text-[var(--text-secondary)]">
                      {mName}
                    </span>
                    <div
                      className="grid flex-1 gap-1"
                      style={{ gridTemplateColumns: "repeat(31, minmax(0, 1fr))" }}
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                        if (d > maxD) {
                          return <div key={d} className="h-6 rounded-md bg-transparent" />;
                        }
                        const item = dayLookup.get(`${m}-${d}`);
                        if (!item) return <div key={d} className="h-6 rounded-md bg-white/5" />;
                        const isSelected =
                          selectedDay?.month === m && selectedDay?.day === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              setSelectedDay(item);
                              setSearchMonth(m);
                              setSearchDay(d);
                            }}
                            title={`${item.label} • Rank #${item.rarityRank} • ${item.normalizedFrequency.toFixed(4)}%`}
                            aria-label={`${item.label}, Rank ${item.rarityRank}, Score ${item.rarityScore}`}
                            className={`flex h-6 w-full items-center justify-center rounded-md border font-mono text-[10px] font-semibold leading-none transition-all hover:scale-110 ${getCellStyle(
                              item.normalizedFrequency
                            )} ${isSelected ? "ring-2 ring-white ring-offset-1 ring-offset-[#080811]" : ""}`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Distribution Charts */}
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard>
            <h2 className="mb-4 font-display text-lg font-bold">Month-Wise Birth Share (%)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#151528",
                      borderColor: "#27273F",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="sharePercent" name="Share (%)" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="mb-4 font-display text-lg font-bold">Day-of-Week Birth Share (%)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weekdayStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#151528",
                      borderColor: "#27273F",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="sharePercent" name="Share (%)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Provenance Bar */}
      {stats && (
        <GlassCard className="flex flex-col justify-between gap-2 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 shrink-0 text-[#22D3EE]" />
            <span>
              <strong>Active Source:</strong> {stats.dataset.sourceOrganization} (
              {stats.dataset.coverageStart} to {stats.dataset.coverageEnd},{" "}
              {stats.dataset.totalBirths.toLocaleString("en-US")} births).
            </span>
          </div>
          <span className="shrink-0">License: {stats.dataset.license}</span>
        </GlassCard>
      )}
    </div>
  );
}
