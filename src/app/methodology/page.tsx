import type { Metadata } from "next";
import Link from "next/link";
import { GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Calculation Methodology",
  description:
    "How BornRare normalizes daily birth counts by calendar exposure, ranks 366 birthdays, handles leap days, and maps scores.",
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
          Statistical Transparency
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          BornRare Calculation Methodology
        </h1>
      </div>

      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          1. Exposure-Normalized Calendar Frequency
        </h2>
        <p>
          In a 21-year span (1994–2014), dates like September 9 occur 21 times, whereas February 29
          occurs only 5 times (1996, 2000, 2004, 2008, 2012). Comparing raw totals alone conflates
          calendar exposure with daily birth rate.
        </p>
        <p>
          For every calendar day (month, day), BornRare calculates the mean births per occurrence:
        </p>
        <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 font-mono text-xs text-[var(--text-primary)]">
{`mean(m, d) = total_births(m, d) / calendar_exposure(m, d)
normalized_frequency(m, d) = mean(m, d) / SUM(mean(all 366 days)) * 100
raw_frequency(m, d) = total_births(m, d) / total_dataset_births * 100`}
        </pre>

        <h2 className="pt-2 font-display text-xl font-bold text-[var(--text-primary)]">
          2. Ranking &amp; Rarity Percentile
        </h2>
        <p>
          All 366 eligible calendar dates are sorted ascending by normalized frequency so that Rank
          #1 represents the lowest per-occurrence birth rate (rarest). Ties receive standard
          competition ranking. Your rarity percentile measures the share of calendar dates that are
          more common than yours:
        </p>
        <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 font-mono text-xs text-[var(--text-primary)]">
{`rarity_percentile = (more_common_days + 0.5 * other_tied_days) / (eligible_days - 1) * 100
rarity_score = round(rarity_percentile)  // deterministic integer 0..100`}
        </pre>

        <h2 className="pt-2 font-display text-xl font-bold text-[var(--text-primary)]">
          3. Product-Defined Rarity Badges
        </h2>
        <p>
          Scores map deterministically to six product-defined tiers: Common (0–39), Uncommon
          (40–59), Rare (60–79), Epic (80–89), Ultra Rare (90–98), and Legendary (99–100). These
          tiers describe calendar frequency only—never personal worth or human uniqueness.
        </p>

        <h2 className="pt-2 font-display text-xl font-bold text-[var(--text-primary)]">
          4. Missing Countries &amp; Exact-Date Scope
        </h2>
        <p>
          Annual national birth totals cannot determine daily calendar rarity. When no validated
          daily dataset exists for a user&apos;s selected country, BornRare marks the country
          dataset as unavailable and presents the US CDC/SSA Reference Population (1994–2014) for
          comparison. Exact-date counts are labeled as <em>observed</em> only when the user&apos;s
          birth date falls inside the dataset&apos;s coverage window.
        </p>

        <div className="pt-2">
          <Link href="/data-sources" className="text-[#22D3EE] underline">
            Inspect active datasets and licenses →
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
