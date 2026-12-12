import type { Metadata } from "next";
import { GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms of use for BornRare birthday analytics and identity cards.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
          Legal Template — Review Before Production Launch
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Terms and Conditions</h1>
      </div>
      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          <strong>1. Informational &amp; Entertainment Purpose:</strong> BornRare provides
          historical demographic birthday statistics alongside entertainment-based cultural profiles
          (such as zodiac signs, birthstones, and symbolic auras). Statistical rarity does not
          measure personal worth or human uniqueness.
        </p>
        <p>
          <strong>2. Acceptable Use:</strong> You agree not to automate bulk scraping, attempt to
          bypass rate limits or bot protections, submit abusive content to the opt-in leaderboard,
          or upload another person&apos;s identifiable information without authorization.
        </p>
        <p>
          <strong>3. Data Accuracy:</strong> Public natality datasets cover specific historical
          years and geographic regions as documented on the Data Sources page.
        </p>
      </GlassCard>
    </div>
  );
}
