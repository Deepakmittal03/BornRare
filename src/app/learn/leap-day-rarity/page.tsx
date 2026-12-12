import type { Metadata } from "next";
import Link from "next/link";
import { loadBuiltinDatasetBySlug } from "@/lib/rarity-engine/datasets";
import { Button, GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "How Rare Is a February 29 Birthday?",
  description:
    "Explore verified US birth dataset statistics on February 29 leap-day births, comparing raw frequency and exposure-adjusted frequency.",
};

export default function LeapDayRarityPage() {
  const dataset = loadBuiltinDatasetBySlug("us-cdc-ssa-1994-2014");
  const feb29 = dataset?.calendarStats.find((s) => s.month === 2 && s.day === 29);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
          BornRare Data Guide
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          How rare is a February 29 birthday?
        </h1>
      </div>

      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          In the Gregorian calendar, February 29 occurs only in leap years (years divisible by 4,
          except century years not divisible by 400). That gives approximately a 1 in 1,461
          calendar-day occurrence rate (~0.0684% of all days).
        </p>
        {feb29 && dataset && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs">Observed Feb 29 Births (US 1994–2014)</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#FBBF24]">
                {feb29.birthCount.toLocaleString("en-US")}
              </p>
              <p className="text-[11px]">Across {feb29.calendarExposure} leap years</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs">Raw Share of Total Births</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#22D3EE]">
                {feb29.rawFrequency.toFixed(4)}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs">Exposure-Adjusted Rate</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#8B5CF6]">
                {feb29.normalizedFrequency.toFixed(4)}%
              </p>
              <p className="text-[11px]">Rank #{feb29.rarityRank} of 366</p>
            </div>
          </div>
        )}
        <p>
          Source: {dataset?.metadata.sourceOrganization} ({dataset?.metadata.coverageStart} to{" "}
          {dataset?.metadata.coverageEnd}).
        </p>
        <Link href="/discover" className="inline-block pt-2">
          <Button>Check Your Birthday</Button>
        </Link>
      </GlassCard>
    </div>
  );
}
