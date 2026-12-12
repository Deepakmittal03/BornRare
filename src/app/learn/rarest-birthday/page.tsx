import type { Metadata } from "next";
import Link from "next/link";
import { loadBuiltinDatasetBySlug } from "@/lib/rarity-engine/datasets";
import { formatCalendarDate } from "@/lib/date-utils";
import { Button, GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "What Is the Rarest Birthday?",
  description:
    "Discover the statistically rarest and most common calendar birthdays in 85.7 million US CDC and SSA birth records.",
};

export default function RarestBirthdayPage() {
  const dataset = loadBuiltinDatasetBySlug("us-cdc-ssa-1994-2014");
  const top5Rarest = dataset?.calendarStats.slice(0, 5) ?? [];
  const top5Common = dataset ? [...dataset.calendarStats].slice(-5).reverse() : [];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
          BornRare Data Guide
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          What is the rarest birthday?
        </h1>
      </div>

      <GlassCard className="space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          In US CDC/NCHS &amp; Social Security Administration daily birth records (1994–2014,{" "}
          {dataset?.metadata.totalBirths.toLocaleString("en-US")} births), major public holidays show the
          lowest per-occurrence birth volume because scheduled inductions and C-sections are rarely
          booked on holidays.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
            <h2 className="mb-3 font-display text-lg font-bold text-[#FBBF24]">
              Top 5 Rarest (Per Occurrence)
            </h2>
            <ul className="space-y-2 text-xs">
              {top5Rarest.map((d) => (
                <li key={`${d.month}-${d.day}`} className="flex justify-between">
                  <span>
                    #{d.rarityRank} {formatCalendarDate(d.month, d.day)}
                  </span>
                  <span className="font-mono">{d.normalizedFrequency.toFixed(4)}%</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
            <h2 className="mb-3 font-display text-lg font-bold text-[#22D3EE]">
              Top 5 Most Common (Per Occurrence)
            </h2>
            <ul className="space-y-2 text-xs">
              {top5Common.map((d) => (
                <li key={`${d.month}-${d.day}`} className="flex justify-between">
                  <span>
                    #{d.rarityRank} {formatCalendarDate(d.month, d.day)}
                  </span>
                  <span className="font-mono">{d.normalizedFrequency.toFixed(4)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link href="/explore" className="inline-block">
          <Button>Explore All 366 Days</Button>
        </Link>
      </GlassCard>
    </div>
  );
}
