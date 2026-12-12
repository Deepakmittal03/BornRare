"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import {
  Award,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Database,
  History,
  Info,
  Paintbrush,
  PartyPopper,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import { Button, GlassCard, RarityBadgePill } from "@/components/ui/primitives";
import { AnimatedCounter } from "@/components/ui/MotionPrimitives";
import { IdentityCard } from "@/components/cards/IdentityCard";
import { SocialSharePanel } from "@/components/cards/SocialSharePanel";
import { buildInitialCardPayload } from "@/components/cards/CardStudio";
import type { BirthdayAnalysisResult } from "@/types/bornrare";
import type { OnThisDayResult } from "@/lib/history/wikimedia";
import { getNextBirthdayDate, getWeekdayUTC } from "@/lib/date-utils";

function downloadBirthdayIcs(result: BirthdayAnalysisResult, nextIso: string) {
  const [y, m, d] = nextIso.split("-");
  const yyyymmdd = `${y}${m}${d}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BornRare//Birthday Reminder//EN",
    "BEGIN:VEVENT",
    `UID:${result.analysisId}@bornrare.app`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${yyyymmdd}`,
    `SUMMARY:${result.user.displayName}'s Birthday (BornRare)`,
    `DESCRIPTION:Next birthday milestone via BornRare.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bornrare-birthday-${yyyymmdd}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ResultsDashboard() {
  const cardPreviewRef = useRef<HTMLDivElement | null>(null);
  const [result, setResult] = useState<BirthdayAnalysisResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [feb29Pref, setFeb29Pref] = useState<"feb28" | "mar1">("mar1");
  const [countdownClock, setCountdownClock] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [history, setHistory] = useState<OnThisDayResult | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("bornrare_latest_analysis");
      if (raw) {
        const parsed = JSON.parse(raw) as BirthdayAnalysisResult;
        setResult(parsed);
      }
    } catch {
      // ignore parse errors
    } finally {
      setLoaded(true);
    }
  }, []);

  // Birthday Special Mode confetti trigger
  useEffect(() => {
    if (result?.isBirthdayToday) {
      try {
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      } catch {
        // ignore headless browser confetti error
      }
    }
  }, [result?.isBirthdayToday]);

  // Fetch On This Day historical events
  useEffect(() => {
    if (!result) return;
    setHistoryLoading(true);
    fetch(`/api/history?month=${result.user.birthMonth}&day=${result.user.birthDay}`)
      .then((r) => r.json())
      .then((d: OnThisDayResult) => setHistory(d))
      .catch(() => setHistory(null))
      .finally(() => setHistoryLoading(false));
  }, [result]);

  // Live countdown ticker
  useEffect(() => {
    if (!result) return;
    const tick = () => {
      const now = new Date();
      const nextBday = getNextBirthdayDate(
        {
          year: result.user.birthYear,
          month: result.user.birthMonth,
          day: result.user.birthDay,
        },
        now,
        feb29Pref
      );
      if (nextBday.isToday) {
        setCountdownClock({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const target = new Date(nextBday.year, nextBday.month - 1, nextBday.day, 0, 0, 0).getTime();
      const diff = Math.max(0, target - now.getTime());
      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      const minutes = Math.floor((diff % 3_600_000) / 60_000);
      const seconds = Math.floor((diff % 60_000) / 1000);
      setCountdownClock({ days, hours, minutes, seconds });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [result, feb29Pref]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-[var(--text-secondary)]">
        Loading your birthday report...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <GlassCard className="space-y-4 p-8">
          <Sparkles className="mx-auto h-10 w-10 text-[#8B5CF6]" />
          <h1 className="font-display text-2xl font-bold">No active birthday report</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            For your privacy, BornRare keeps your personal birthday report in your local browser
            session rather than exposing birth dates in URLs. Start a fresh analysis below.
          </p>
          <Link href="/discover" className="inline-block">
            <Button>Discover My Rarity</Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const primary = result.primaryRarity;
  const score = primary.rarityScore ?? 0;
  const ringCircumference = 2 * Math.PI * 54;
  const ringOffset = ringCircumference * (1 - score / 100);
  const nextBdayResolved = getNextBirthdayDate(
    {
      year: result.user.birthYear,
      month: result.user.birthMonth,
      day: result.user.birthDay,
    },
    new Date(),
    feb29Pref
  );

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Birthday Special Mode Banner */}
      {result.isBirthdayToday && (
        <GlassCard className="border-[#FBBF24]/60 bg-gradient-to-r from-[#311042]/90 via-[#1C0F2E]/90 to-[#1A1A3A]/90 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FBBF24]/20 text-[#FBBF24]">
                <PartyPopper className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
                  Birthday Special Mode Unlocked
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  Happy Birthday, {result.user.displayName}! Turning {result.lifeStats.ageYears} today!
                </h2>
                <p className="text-sm text-amber-100/80">
                  Your exclusive Birthday Special card theme is unlocked in the Card Studio.
                </p>
              </div>
            </div>
            <Link href="/customize?special=1">
              <Button>Open Special Card</Button>
            </Link>
          </div>
        </GlassCard>
      )}

      {/* Section A: Welcome Reveal */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-7 sm:p-9"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <RarityBadgePill badge={primary.rarityBadge} />
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 text-xs">
                {result.user.countryFlag} {result.user.countryName}
              </span>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {result.calendarFacts.birthMonthName} {result.user.birthDay}, {result.user.birthYear}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              {result.user.displayName}, your birthday has a story of its own.
            </h1>
            <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
              {result.identity.quote}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/customize">
              <Button>
                <Paintbrush className="h-4 w-4" />
                Customize &amp; Share Card
              </Button>
            </Link>
            <Link href="/battle">
              <Button variant="secondary">
                <Swords className="h-4 w-4 text-[#EC4899]" />
                Birthday Battle
              </Button>
            </Link>
          </div>
        </div>

        {/* Storage & Deletion Token Transparency Bar */}
        {result.storedWithConsent && result.deletionToken && (
          <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4 text-xs sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-[#86EFAC]">
                Saved with your consent (Sheets sync: {result.sheetsSyncStatus})
              </p>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                Save this one-time deletion token if you ever wish to erase your record:{" "}
                <code className="font-mono text-[var(--text-primary)]">{result.deletionToken}</code>
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(result.deletionToken!);
                setCopiedToken(true);
                setTimeout(() => setCopiedToken(false), 2000);
              }}
            >
              {copiedToken ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedToken ? "Copied" : "Copy Token"}
            </Button>
          </div>
        )}
      </motion.section>

      {/* Instant Shareable Digital Pass & Social Sharing (X / Twitter, LinkedIn, Instagram) */}
      <section className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <IdentityCard
            cardRef={cardPreviewRef}
            payload={buildInitialCardPayload(result)}
            qrTargetUrl={shareUrl || "https://bornrare.app"}
          />
        </div>
        <GlassCard className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Share Your Pass
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                Post to Social Media
              </h2>
            </div>
            <Link href="/customize">
              <Button size="sm" variant="outline">
                <Paintbrush className="h-3.5 w-3.5" />
                Edit Themes
              </Button>
            </Link>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Share directly to X (Twitter), LinkedIn, or Instagram—or customize 8 themes, accent
            colors, and privacy toggles in the Card Studio.
          </p>
          <SocialSharePanel
            analysis={result}
            payload={buildInitialCardPayload(result)}
            cardRef={cardPreviewRef}
            onShareUrlChange={setShareUrl}
          />
        </GlassCard>
      </section>

      {/* Section B & C: Rarity Score + Reference Population Rarity */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="grid gap-6 lg:grid-cols-12"
      >
        <GlassCard className="flex flex-col items-center justify-center text-center lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#22D3EE]">
            Birthday Rarity Score
          </p>

          {primary.available ? (
            <>
              <div className="relative my-6 flex h-40 w-40 items-center justify-center">
                <svg className="h-40 w-40 -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-4xl font-bold text-[#A78BFA]">
                    <AnimatedCounter value={primary.rarityScore ?? 0} />
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">out of 100</span>
                </div>
              </div>

              <RarityBadgePill badge={primary.rarityBadge} className="mb-3" />
              <div className="grid w-full grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">Percentile</p>
                  <p className="font-mono text-lg font-bold text-[#22D3EE]">
                    {primary.rarityPercentile?.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">Normalized Freq.</p>
                  <p className="font-mono text-lg font-bold text-[#FBBF24]">
                    {primary.normalizedFrequencyPercent?.toFixed(4)}%
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs text-[var(--text-secondary)]">
                Scope: {primary.scopeLabel}.{" "}
                <Link href="/data-sources" className="text-[#A78BFA] underline">
                  Inspect dataset source
                </Link>
              </p>
            </>
          ) : (
            <div className="my-6 space-y-2 text-sm text-[var(--text-secondary)]">
              <ShieldAlert className="mx-auto h-8 w-8 text-amber-400" />
              <p>Reliable rarity score unavailable for this selection.</p>
            </div>
          )}
        </GlassCard>

        {/* Section C & D: Reference & Country-Specific Rarity */}
        <div className="space-y-6 lg:col-span-7">
          <GlassCard>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Reference Population Breakdown
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {result.referenceRarity.scopeLabel}
                </h2>
              </div>
              <Database className="h-5 w-5 text-[var(--text-secondary)]" />
            </div>

            {result.referenceRarity.available && (
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Calendar Rank</p>
                  <p className="mt-1 font-mono text-xl font-bold">
                    #{result.referenceRarity.rarityRank}{" "}
                    <span className="text-xs font-normal text-[var(--text-secondary)]">
                      / {result.referenceRarity.eligibleDayCount}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Vs. Average Day</p>
                  <p className="mt-1 font-mono text-xl font-bold">
                    {(result.referenceRarity.deltaFromAveragePercent ?? 0) >= 0 ? "+" : ""}
                    {result.referenceRarity.deltaFromAveragePercent?.toFixed(4)}%
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Sample Size</p>
                  <p className="mt-1 font-mono text-lg font-bold">
                    {result.referenceRarity.dataset?.totalBirths.toLocaleString("en-US")}
                  </p>
                </div>
              </div>
            )}

            {result.referenceRarity.mostCommonBirthday && result.referenceRarity.rarestBirthday && (
              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                  <span className="text-[var(--text-secondary)]">Rarest in dataset: </span>
                  <strong className="font-mono text-[#FBBF24]">
                    {result.referenceRarity.rarestBirthday.label} (
                    {result.referenceRarity.rarestBirthday.frequencyPercent.toFixed(4)}%)
                  </strong>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                  <span className="text-[var(--text-secondary)]">Most common in dataset: </span>
                  <strong className="font-mono text-[#22D3EE]">
                    {result.referenceRarity.mostCommonBirthday.label} (
                    {result.referenceRarity.mostCommonBirthday.frequencyPercent.toFixed(4)}%)
                  </strong>
                </div>
              </div>
            )}

            {result.referenceRarity.leapDayExplanation && (
              <div className="mt-4 rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 p-3.5 text-xs leading-relaxed">
                <strong>Leap-Day Methodology:</strong>{" "}
                {result.referenceRarity.leapDayExplanation.explanation}
              </div>
            )}
          </GlassCard>

          <GlassCard>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Country-Specific Comparison ({result.user.countryFlag} {result.user.countryName})
            </p>
            {result.countryRarity.available ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                  <p className="text-xs text-[var(--text-secondary)]">Country Rank</p>
                  <p className="font-mono text-lg font-bold">#{result.countryRarity.rarityRank}</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                  <p className="text-xs text-[var(--text-secondary)]">Country Percentile</p>
                  <p className="font-mono text-lg font-bold">
                    {result.countryRarity.rarityPercentile?.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                  <p className="text-xs text-[var(--text-secondary)]">Country Freq.</p>
                  <p className="font-mono text-lg font-bold">
                    {result.countryRarity.normalizedFrequencyPercent?.toFixed(4)}%
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.countryRarity.reasonIfUnavailable}</span>
              </div>
            )}
          </GlassCard>
        </div>
      </motion.section>

      {/* Section E: Birthday Twins */}
      <section>
        <GlassCard>
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="font-display text-xl font-bold">Birthday Twins (Observed Birth Records)</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">
                Recorded Births on {result.calendarFacts.birthMonthName} {result.user.birthDay}
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#22D3EE]">
                {result.birthdayTwins.sameDayMonth.estimatedBirthsInDataset !== null
                  ? result.birthdayTwins.sameDayMonth.estimatedBirthsInDataset.toLocaleString("en-US")
                  : "Unavailable"}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {result.birthdayTwins.sameDayMonth.methodologyNote}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">
                Exact Birth Date ({result.user.dateOfBirth}) —{" "}
                <span className="uppercase">{result.birthdayTwins.sameExactDate.observationType}</span>
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#8B5CF6]">
                {result.birthdayTwins.sameExactDate.count !== null
                  ? result.birthdayTwins.sameExactDate.count.toLocaleString("en-US")
                  : "Unavailable"}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {result.birthdayTwins.sameExactDate.methodologyNote}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            {result.birthdayTwins.livingTwinsDisclaimer}
          </p>
        </GlassCard>
      </section>

      {/* Section F & G: Birth Calendar Facts & Life Statistics */}
      <section className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#8B5CF6]" />
            <h2 className="font-display text-xl font-bold">Birth Calendar Facts</h2>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Weekday Born", result.calendarFacts.weekdayAtBirth],
              ["Weekend / Weekday", result.calendarFacts.isWeekendBirth ? "Weekend Arrival" : "Weekday Arrival"],
              ["Day of Year", `Day ${result.calendarFacts.dayOfYear}`],
              ["ISO Week Number", `Week ${result.calendarFacts.isoWeekNumber}`],
              [`Season (${result.calendarFacts.hemisphereUsed})`, result.calendarFacts.birthSeason],
              ["Leap Year Birth", result.calendarFacts.isLeapYearOfBirth ? "Yes" : "No"],
              ["Generation", result.calendarFacts.generation],
              ["Next Birthday Day", getWeekdayUTC(nextBdayResolved.year, nextBdayResolved.month, nextBdayResolved.day)],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
                <dd className="mt-0.5 font-display font-semibold">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            {result.calendarFacts.generationRangeNote}
          </p>
        </GlassCard>

        <GlassCard>
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="font-display text-xl font-bold">Life Statistics</h2>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {[
              ["Current Age", `${result.lifeStats.ageYears} yrs`],
              ["Months Alive", result.lifeStats.monthsSinceBirth.toLocaleString("en-US")],
              ["Weeks Alive", result.lifeStats.weeksSinceBirth.toLocaleString("en-US")],
              ["Days Alive", result.lifeStats.daysSinceBirth.toLocaleString("en-US")],
              ["Approx. Hours", result.lifeStats.approxHoursSinceBirth.toLocaleString("en-US")],
              ["Approx. Minutes", result.lifeStats.approxMinutesSinceBirth.toLocaleString("en-US")],
              ["Approx. Seconds", result.lifeStats.approxSecondsSinceBirth.toLocaleString("en-US")],
              ["Birthdays Celebrated", String(result.lifeStats.birthdaysCelebrated)],
              ["Leap Days Lived", String(result.lifeStats.leapDaysExperienced)],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                <dt className="text-[11px] text-[var(--text-secondary)]">{label}</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            {result.lifeStats.approximateNote}
          </p>
        </GlassCard>
      </section>

      {/* Section H & I: Birthday Countdown & Life Milestones */}
      <section className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Live Birthday Countdown
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                {nextBdayResolved.label}
              </h2>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => downloadBirthdayIcs(result, nextBdayResolved.iso)}
            >
              <CalendarPlus className="h-4 w-4" />
              .ICS
            </Button>
          </div>

          {result.calendarFacts.isFeb29Birth && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--text-secondary)]">Non-leap celebration:</span>
              <button
                type="button"
                onClick={() => setFeb29Pref("feb28")}
                className={`rounded-lg px-2.5 py-1 ${feb29Pref === "feb28" ? "bg-[#8B5CF6] text-white" : "bg-[var(--bg-secondary)]"}`}
              >
                Feb 28
              </button>
              <button
                type="button"
                onClick={() => setFeb29Pref("mar1")}
                className={`rounded-lg px-2.5 py-1 ${feb29Pref === "mar1" ? "bg-[#8B5CF6] text-white" : "bg-[var(--bg-secondary)]"}`}
              >
                Mar 1
              </button>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              ["Days", countdownClock.days],
              ["Hours", countdownClock.hours],
              ["Min", countdownClock.minutes],
              ["Sec", countdownClock.seconds],
            ].map(([lbl, num]) => (
              <div
                key={lbl}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-3"
              >
                <p className="font-mono text-2xl font-bold text-[#FBBF24]">{num}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{lbl}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-[var(--text-secondary)]">
            Turning <strong>{result.countdown.ageOnNextBirthday}</strong> on your next birthday.
            Next milestone birthday: <strong>Age {result.countdown.nextMilestoneAge}</strong> (in{" "}
            {result.countdown.nextMilestoneYearsUntil} years).
          </p>
        </GlassCard>

        <GlassCard className="lg:col-span-7">
          <h2 className="mb-4 font-display text-xl font-bold">Life Milestones</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {result.milestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold">{m.label}</p>
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    {m.targetDate} {m.isApproximate ? "(approx.)" : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    m.isPast
                      ? "bg-[#22C55E]/15 text-[#22C55E]"
                      : "bg-[#8B5CF6]/15 text-[#A78BFA]"
                  }`}
                >
                  {m.isPast ? "Reached" : `In ${m.daysUntil.toLocaleString("en-US")}d`}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* Section J: Birthday Identity & Aura */}
      <section>
        <GlassCard>
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Birthday Identity &amp; Aura
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold">
                {result.identity.symbolicTitle}
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)]">
              Entertainment Feature
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Aura Orb */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 text-center lg:col-span-4">
              <motion.div
                animate={{ scale: [1, 1.06, 1], rotate: [0, 8, -8, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="h-28 w-28 rounded-full shadow-[0_0_45px_rgba(139,92,246,0.35)]"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${result.identity.aura.colors[0]}, ${result.identity.aura.colors[1]}, ${result.identity.aura.colors[2]})`,
                }}
              />
              <h3 className="mt-4 font-display text-lg font-bold">
                {result.identity.aura.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {result.identity.aura.description}
              </p>
              <div className="mt-3 flex gap-1.5">
                {result.identity.aura.colors.map((c) => (
                  <span
                    key={c}
                    className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-[10px]"
                    style={{ backgroundColor: `${c}25`, color: c }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Cultural & Symbolic facts + Achievements */}
            <div className="space-y-4 lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Western Zodiac</p>
                  <p className="mt-1 font-display font-bold">
                    {result.identity.westernZodiac.symbol} {result.identity.westernZodiac.sign}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {result.identity.westernZodiac.element} • {result.identity.westernZodiac.dateRange}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Chinese Zodiac</p>
                  <p className="mt-1 font-display font-bold">
                    {result.identity.chineseZodiac.element} {result.identity.chineseZodiac.animal}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {result.identity.chineseZodiac.lunarYearNote}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Birthstone &amp; Flower</p>
                  <p className="mt-1 text-sm font-semibold">{result.identity.birthstone}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {result.identity.birthFlower}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Award className="h-3.5 w-3.5 text-[#FBBF24]" />
                  Unlocked Achievement Badges
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.identity.badges.map((b) => (
                    <span
                      key={b.id}
                      title={b.description}
                      className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-3 py-1.5 text-xs font-medium text-[#FDE68A]"
                    >
                      {b.title}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                {result.identity.entertainmentDisclaimer}
              </p>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* On This Day */}
      <section>
        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-[#22D3EE]" />
              <h2 className="font-display text-xl font-bold">
                On This Day: {result.calendarFacts.birthMonthName} {result.user.birthDay}
              </h2>
            </div>
            <Link
              href={`/history?month=${result.user.birthMonth}&day=${result.user.birthDay}`}
              className="text-xs text-[#22D3EE] hover:underline"
            >
              Open full history page →
            </Link>
          </div>

          {historyLoading ? (
            <p className="text-sm text-[var(--text-secondary)]">Loading Wikimedia events...</p>
          ) : history?.error ? (
            <p className="text-sm text-[var(--text-secondary)]">{history.error}</p>
          ) : history ? (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Historical Events
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {history.events.slice(0, 5).map((ev, i) => (
                    <li key={i} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                      <span className="font-mono text-xs font-bold text-[#22D3EE]">{ev.year}</span>{" "}
                      <span className="text-[var(--text-primary)]">{ev.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Notable Births
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {history.births.slice(0, 5).map((b, i) => (
                    <li key={i} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
                      <span className="font-mono text-xs font-bold text-[#EC4899]">{b.year}</span>{" "}
                      <span className="text-[var(--text-primary)]">{b.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {history && (
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              Source: {history.sourceName} •{" "}
              <a href={history.sourceUrl} target="_blank" rel="noreferrer" className="text-[#22D3EE] underline">
                Wikipedia reference
              </a>
            </p>
          )}
        </GlassCard>
      </section>
    </div>
  );
}
