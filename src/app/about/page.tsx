import type { Metadata } from "next";
import Link from "next/link";
import { Button, GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About BornRare",
  description:
    "BornRare combines transparent birth statistics, interactive visualizations, and shareable digital identity cards.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
          About BornRare
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-5xl">
          Billions of people. One birthday identity.
        </h1>
        <p className="text-base text-[var(--text-secondary)]">
          BornRare transforms real demographic birth records into an expressive, privacy-respecting
          personal report and collectible identity card.
        </p>
      </div>

      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Our Design Principles
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Statistical Honesty:</strong> Every rarity score and percentile is computed
            deterministically from real daily birth datasets—never random numbers or fabricated claims.
          </li>
          <li>
            <strong>Privacy by Design:</strong> You never need an account. Storage consent is
            explicitly optional, birth dates never appear in URLs, and minors under 13 are
            protected from identifiable persistence.
          </li>
          <li>
            <strong>Clear Separation of Science &amp; Fun:</strong> Demographic birth rates and
            calendar facts are clearly distinguished from symbolic entertainment features like
            zodiac profiles and birthday auras.
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-4">
          <Link href="/discover">
            <Button>Discover My Rarity</Button>
          </Link>
          <Link href="/explore">
            <Button variant="secondary">Open Birthday Explorer</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
