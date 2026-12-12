import type { Metadata } from "next";
import Link from "next/link";
import { GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How BornRare handles your name, date of birth, country selection, optional storage consent, and data deletion rights.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#22C55E]">
          Privacy by Design (Template — Review Before Production Launch)
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
      </div>

      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p>
          <strong>1. Accountless &amp; Consent-First Processing:</strong> You may use BornRare to
          calculate birthday rarity, view reports, and download identity cards without creating an
          account or allowing us to store your personal information.
        </p>
        <p>
          <strong>2. What We Store When You Consent:</strong> Only if you explicitly check the
          optional storage consent checkbox (and are 13 years or older), BornRare stores your
          display name, date of birth, selected country, calculated analytics, and consent
          timestamp in our PostgreSQL database and synchronizes a record to our private
          administrator Google Sheet.
        </p>
        <p>
          <strong>3. Age-Appropriate Safeguards:</strong> If the entered birth date indicates an age
          under 13, BornRare blocks persistence of identifiable details in the database and Google
          Sheets unless verified legal guardian consent workflows are implemented.
        </p>
        <p>
          <strong>4. Public Share Cards:</strong> Creating a public share link requires your explicit
          action. Only the card fields you toggle on are saved in the public share payload, using
          an opaque random token. Public share pages are marked <code>noindex</code>.
        </p>
        <p>
          <strong>5. Data Deletion &amp; Retention:</strong> Consenting submissions receive a
          one-time deletion token. Submitting that token on our{" "}
          <Link href="/privacy/delete" className="text-[#22D3EE] underline">
            Data Deletion page
          </Link>{" "}
          removes matching database records, Google Sheets rows, and public share cards. Automated
          encrypted database backups rotate on the hosting provider&apos;s backup schedule.
        </p>
      </GlassCard>
    </div>
  );
}
