"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Swords,
} from "lucide-react";
import { Button, GlassCard, Skeleton } from "@/components/ui/primitives";
import { AnimatedCounter } from "@/components/ui/MotionPrimitives";
import { DiscoverForm } from "@/components/forms/DiscoverForm";
import { IdentityCard } from "@/components/cards/IdentityCard";
import { CARD_THEMES } from "@/lib/card-generator/themes";
import type { CardThemeId, PublicCardPayload } from "@/types/bornrare";
import { cn } from "@/lib/utils";

interface CommunityStats {
  sufficientData: boolean;
  totalSubmissions: number;
  totalCardsGenerated: number;
  countriesRepresented: number;
  totalShareActions: number;
  mostExploredBirthdays: Array<{ date: string; count: number }>;
}

const CAPABILITIES = [
  {
    num: "01",
    color: "#8B5CF6",
    title: "Real Natality Rarity",
    desc: "Normalized against 85,712,738 observed US CDC & SSA daily births across all 366 calendar dates.",
  },
  {
    num: "02",
    color: "#22D3EE",
    title: "Transparent Regional Scope",
    desc: "Country comparisons use verified daily datasets when loaded, or clearly labeled reference data when unavailable.",
  },
  {
    num: "03",
    color: "#EC4899",
    title: "Observed Birthday Twins",
    desc: "Separates historical same-day/month totals from exact birth-year daily counts without inventing living estimates.",
  },
  {
    num: "04",
    color: "#FBBF24",
    title: "8-Theme Collectible Cards",
    desc: "Customize privacy toggles, QR links, and export PNG/JPEG/WebP cards sized for X, LinkedIn, and Instagram.",
  },
  {
    num: "05",
    color: "#3B82F6",
    title: "Birthday Battle Mode",
    desc: "Compare two birthdays head-to-head on the exact same dataset scope with winner verdicts and charts.",
  },
  {
    num: "06",
    color: "#22C55E",
    title: "Milestones & On This Day",
    desc: "Track 10,000 days alive, 1 billion approximate seconds, live countdowns, and Wikimedia historical events.",
  },
];

const FAQS = [
  {
    q: "How is birthday rarity calculated?",
    a: "We aggregate real daily live-birth records, normalize each calendar date by the number of times that date occurred in the dataset (calendar exposure), rank all 366 days from lowest to highest frequency, and compute your deterministic percentile and 0–100 score.",
  },
  {
    q: "Are these statistics accurate?",
    a: "Yes—every statistic comes directly from verified public natality datasets (US CDC/NCHS 1994–2003 and US SSA 2000–2014, totaling 85,712,738 observed births). We never invent random numbers or synthetic distributions.",
  },
  {
    q: "Is my date of birth stored?",
    a: "No, unless you explicitly check the optional storage consent box. You can generate your complete report, customize your card, and download it without creating an account or persisting personal data.",
  },
  {
    q: "Can I use BornRare without signing up?",
    a: "Yes. BornRare is 100% accountless for visitors. Admin authentication is strictly restricted to platform operators.",
  },
  {
    q: "How do I share my card?",
    a: "Export your card as high-resolution PNG, JPEG, or WebP for Instagram, LinkedIn, or X, use native device sharing, or publish an opaque-token public share link with your chosen privacy toggles.",
  },
  {
    q: "What happens if my country has no birth dataset?",
    a: "If no validated daily birth dataset is loaded for your selected country, BornRare explicitly states that the country dataset is unavailable and transparently presents the US CDC/SSA reference population for comparison.",
  },
  {
    q: "Can I delete my information?",
    a: "Yes. Every consenting submission receives a one-time deletion token. Entering that token on the Delete My Data page removes matching database records, Google Sheets rows, and public share cards.",
  },
  {
    q: "How are leap-day birthdays handled?",
    a: "February 29 is tracked with both its raw share of all births and its exposure-adjusted per-occurrence frequency, and you can choose February 28 or March 1 for non-leap-year countdowns.",
  },
];

const DEMO_CARD_BASE: PublicCardPayload = {
  displayName: "Alex Mercer (Demo)",
  showName: true,
  countryCode: "US",
  countryName: "United States",
  countryFlag: "🇺🇸",
  showCountry: true,
  birthdayLabel: "December 25 (Demo)",
  hideYear: true,
  hideFullBirthday: false,
  hideAge: true,
  rarityScore: 100,
  rarityPercentile: 100,
  rarityRank: 1,
  eligibleDays: 366,
  sameDayBirths: 138427,
  daysUntilBirthday: 13,
  birthdayFrequencyPercent: 0.1725,
  rarityBadge: "Legendary",
  weekdayAtBirth: "Monday",
  generation: "Millennial",
  zodiacLabel: "♑ Capricorn",
  birthstone: "Turquoise & Tanzanite",
  symbolicTitle: "Archivist of Starlight",
  quote: "Statistics describe the crowd, while your story gives the date its meaning.",
  datasetScopeLabel: "Sample Demo (US CDC/SSA 1994–2014)",
  auraTitle: "Cosmic Explorer",
  auraColors: ["#8B5CF6", "#3B82F6", "#22D3EE"],
  theme: "cosmic-purple",
  accentColor: "#8B5CF6",
  showQrCode: true,
  selectedStats: ["score", "percentile", "frequency", "weekday", "generation", "aura"],
};

export function LandingContent() {
  const [demoTheme, setDemoTheme] = useState<CardThemeId>("cosmic-purple");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [community, setCommunity] = useState<CommunityStats | null>(null);

  useEffect(() => {
    fetch("/api/statistics")
      .then((r) => r.json())
      .then((d) => {
        if (d.community) setCommunity(d.community);
      })
      .catch(() => {});
  }, []);

  const demoPayload: PublicCardPayload = {
    ...DEMO_CARD_BASE,
    theme: demoTheme,
    accentColor: CARD_THEMES[demoTheme]?.accentDefault ?? "#8B5CF6",
  };

  return (
    <div className="space-y-24 pb-16">
      {/* Hero + Immediate Discover Form */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-5 lg:pt-4"
          >
            <span className="inline-flex h-7 items-center gap-2 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3.5 text-xs font-semibold leading-none text-[#A78BFA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] animate-pulse" />
              Birthday Rarity &amp; Identity
            </span>

            <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              How rare is your{" "}
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#22D3EE] to-[#F472B6] bg-clip-text text-transparent">
                birthday?
              </span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[var(--text-secondary)]">
              See where your birth date ranks among 85.7 million verified daily birth records,
              explore life milestones, and create a shareable birthday card for X, LinkedIn, or
              Instagram.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/explore">
                <Button size="md" variant="secondary">
                  <Compass className="h-4 w-4 text-[#22D3EE]" />
                  <span>Explore 366-Day Heatmap</span>
                </Button>
              </Link>
              <Link href="/battle">
                <Button size="md" variant="outline">
                  <Swords className="h-4 w-4 text-[#EC4899]" />
                  <span>Birthday Battle</span>
                </Button>
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs">
              <div>
                <dt className="text-[var(--text-secondary)]">Birth Records</dt>
                <dd className="mt-1 font-mono text-lg font-bold text-[#22D3EE]">
                  <AnimatedCounter value={85.7} decimals={1} suffix="M+" />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">Calendar Days</dt>
                <dd className="mt-1 font-mono text-lg font-bold text-[#A78BFA]">
                  <AnimatedCounter value={366} />
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">Card Themes</dt>
                <dd className="mt-1 font-mono text-lg font-bold text-[#FBBF24]">
                  <AnimatedCounter value={8} />
                </dd>
              </div>
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
              <DiscoverForm compact />
            </Suspense>
          </motion.div>
        </div>
      </section>

      {/* Interactive Sample Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-block rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              Demonstration Sample Data
            </span>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Your birthday stats, styled to share
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Preview our 8 card themes below using demonstration data for December 25 (rank #1 in
              US CDC/SSA records). When you generate your own card, you control what stays
              private.
            </p>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(CARD_THEMES) as CardThemeId[])
                .filter((id) => id !== "birthday-special")
                .map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDemoTheme(id)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-200",
                      demoTheme === id
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[var(--text-primary)] shadow-sm scale-[1.03]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[#8B5CF6]/50 hover:text-[var(--text-primary)]"
                    )}
                  >
                    {CARD_THEMES[id].name}
                  </button>
                ))}
            </div>

            <div className="pt-1">
              <Link href="/discover">
                <Button>
                  <span>Create Your Card</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <IdentityCard key={demoTheme} payload={demoPayload} isDemo />
          </div>
        </div>
      </motion.section>

      {/* Colored Capabilities Bento */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#22D3EE]">
              What&apos;s Included
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold">
              Built on real data, animated for discovery
            </h2>
          </div>
          <Link href="/methodology" className="text-sm font-medium text-[#A78BFA] hover:underline">
            Read statistical methodology →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="glass-card group relative overflow-hidden p-6 hover:-translate-y-1"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-0.5 opacity-80 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: item.color }}
              />
              <span
                className="font-mono text-xs font-bold"
                style={{ color: item.color }}
              >
                {item.num}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Community Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <GlassCard className="gradient-border p-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
                Community Activity
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold">
                Aggregated Platform Statistics
              </h2>
            </div>
            <span className="text-xs text-[var(--text-secondary)]">
              Consenting submissions &amp; shared cards only
            </span>
          </div>

          {!community || !community.sufficientData ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-7 text-center">
              <p className="font-display text-base font-semibold">
                Waiting for sufficient community activity
              </p>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                BornRare never shows fabricated visitor numbers. Aggregate platform totals appear
                automatically once 5 consenting submissions or share cards are recorded (currently{" "}
                <span className="font-mono text-[var(--text-primary)]">
                  {community?.totalSubmissions ?? 0}
                </span>{" "}
                submissions and{" "}
                <span className="font-mono text-[var(--text-primary)]">
                  {community?.totalCardsGenerated ?? 0}
                </span>{" "}
                cards).
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Cards Generated</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#A78BFA]">
                  <AnimatedCounter value={community.totalCardsGenerated} />
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Countries Represented</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#22D3EE]">
                  <AnimatedCounter value={community.countriesRepresented} />
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Share Actions</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#EC4899]">
                  <AnimatedCounter value={community.totalShareActions} />
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Most Explored</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FBBF24]">
                  {community.mostExploredBirthdays.length > 0
                    ? community.mostExploredBirthdays.map((b) => `${b.date} (${b.count})`).join(", ")
                    : "Collecting data"}
                </p>
              </div>
            </div>
          )}
        </GlassCard>
      </motion.section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#22D3EE]">
            FAQ
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold">
            Questions &amp; Transparency
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold transition-colors hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200",
                      isOpen && "rotate-180 text-[#22D3EE]"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
