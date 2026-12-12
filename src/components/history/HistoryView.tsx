"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { History } from "lucide-react";
import { Button, GlassCard, Skeleton } from "@/components/ui/primitives";
import { MONTH_NAMES, getDaysInMonth } from "@/lib/date-utils";
import type { OnThisDayResult } from "@/lib/history/wikimedia";

export function HistoryView() {
  const params = useSearchParams();
  const [month, setMonth] = useState(Number(params.get("month")) || new Date().getMonth() + 1);
  const [day, setDay] = useState(Number(params.get("day")) || new Date().getDate());
  const [data, setData] = useState<OnThisDayResult | null>(null);
  const [loading, setLoading] = useState(true);

  const load = (m: number, d: number) => {
    setLoading(true);
    fetch(`/api/history?month=${m}&day=${d}`)
      .then((r) => r.json())
      .then((res: OnThisDayResult) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(month, day);
  }, [month, day]);

  const maxD = getDaysInMonth(2024, month);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
            Wikimedia REST API
          </p>
          <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-bold sm:text-4xl">
            <History className="h-7 w-7 text-[#22D3EE]" />
            On This Day in History
          </h1>
        </div>

        <div className="flex gap-2">
          <select
            aria-label="Month"
            value={month}
            onChange={(e) => {
              const m = Number(e.target.value);
              setMonth(m);
              setDay((d) => Math.min(d, getDaysInMonth(2024, m)));
            }}
            className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
          >
            {MONTH_NAMES.map((mName, idx) => (
              <option key={mName} value={idx + 1}>
                {mName}
              </option>
            ))}
          </select>

          <select
            aria-label="Day"
            value={Math.min(day, maxD)}
            onChange={(e) => setDay(Number(e.target.value))}
            className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
          >
            {Array.from({ length: maxD }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <Button size="sm" variant="secondary" onClick={() => load(month, day)}>
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : data?.error ? (
        <GlassCard>
          <p className="text-sm text-[var(--text-secondary)]">{data.error}</p>
        </GlassCard>
      ) : data ? (
        <div className="grid gap-6 md:grid-cols-2">
          <GlassCard className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#22D3EE]">
              Historical Events ({data.dateLabel})
            </h2>
            <ul className="space-y-3 text-sm">
              {data.events.map((ev, idx) => (
                <li key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <span className="font-mono text-xs font-bold text-[#22D3EE]">{ev.year}</span>{" "}
                  <span>{ev.text}</span>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#EC4899]">
              Famous Births ({data.dateLabel})
            </h2>
            <ul className="space-y-3 text-sm">
              {data.births.map((b, idx) => (
                <li key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <span className="font-mono text-xs font-bold text-[#EC4899]">{b.year}</span>{" "}
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      ) : null}

      {data && (
        <p className="text-xs text-[var(--text-secondary)]">
          Source attribution: {data.sourceName} •{" "}
          <a href={data.sourceUrl} target="_blank" rel="noreferrer" className="text-[#22D3EE] underline">
            {data.sourceUrl}
          </a>
        </p>
      )}
    </div>
  );
}
