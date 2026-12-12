"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Calendar, Globe, Lock, ShieldCheck } from "lucide-react";
import { Button, GlassCard, Input } from "@/components/ui/primitives";
import { CountrySelector } from "./CountrySelector";
import { parseAndValidateDob } from "@/lib/date-utils";
import type { BirthdayAnalysisResult } from "@/types/bornrare";

const LOADING_STAGES = [
  "Exploring your birthday...",
  "Analyzing available birth statistics...",
  "Comparing birthday frequencies...",
  "Calculating your rarity...",
  "Creating your birthday identity...",
];

export function DiscoverForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referralCode = searchParams.get("ref");

  const [displayName, setDisplayName] = useState("");
  const [dateInput, setDateInput] = useState("1998-09-09");
  const [countryCode, setCountryCode] = useState("IN");
  const [storageConsent, setStorageConsent] = useState(false);
  const [optInLeaderboard, setOptInLeaderboard] = useState(false);
  const [leaderboardAnonymous, setLeaderboardAnonymous] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [skipAnimation, setSkipAnimation] = useState(false);

  const dobValidation = useMemo(() => parseAndValidateDob(dateInput), [dateInput]);

  const estimatedMinor = useMemo(() => {
    if (!dobValidation.valid) return false;
    const now = new Date();
    let age = now.getFullYear() - dobValidation.dob.year;
    if (
      now.getMonth() + 1 < dobValidation.dob.month ||
      (now.getMonth() + 1 === dobValidation.dob.month && now.getDate() < dobValidation.dob.day)
    ) {
      age -= 1;
    }
    return age < 13;
  }, [dobValidation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError("Please enter your name or display name.");
      return;
    }
    if (trimmedName.length > 50) {
      setError("Display name must be 50 characters or fewer.");
      return;
    }
    if (!dobValidation.valid) {
      setError(dobValidation.error);
      return;
    }

    setSubmitting(true);
    setLoadingStage(0);

    const stageTimer = setInterval(() => {
      setLoadingStage((prev) => (prev < LOADING_STAGES.length - 1 ? prev + 1 : prev));
    }, 320);

    try {
      const apiPromise = fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: trimmedName,
          dateOfBirth: dobValidation.dob.isoDate,
          countryCode,
          storageConsent: estimatedMinor ? false : storageConsent,
          optInLeaderboard: estimatedMinor ? false : storageConsent && optInLeaderboard,
          leaderboardAnonymous,
          referralSource: referralCode,
        }),
      });

      const minDelay = skipAnimation
        ? Promise.resolve()
        : new Promise((resolve) => setTimeout(resolve, 1200));

      const [resp] = await Promise.all([apiPromise, minDelay]);
      const data = (await resp.json()) as BirthdayAnalysisResult & { error?: string };
      if (!resp.ok) {
        setError(data.error || "Unable to analyze birthday. Please check your details.");
        setSubmitting(false);
        clearInterval(stageTimer);
        return;
      }

      sessionStorage.setItem("bornrare_latest_analysis", JSON.stringify(data));
      clearInterval(stageTimer);
      router.push("/results");
    } catch {
      clearInterval(stageTimer);
      setError("Network error while analyzing birthday. Please retry.");
      setSubmitting(false);
    }
  };

  const todayMax = new Date().toISOString().slice(0, 10);

  return (
    <>
      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080811]/95 px-6 text-center backdrop-blur-xl"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="mb-8 flex h-32 w-32 items-center justify-center rounded-full border border-[#8B5CF6]/40 bg-[radial-gradient(circle,rgba(139,92,246,0.35),rgba(34,211,238,0.1),transparent)] shadow-[0_0_80px_rgba(139,92,246,0.35)]"
          >
            <Globe className="h-14 w-14 text-[#22D3EE]" />
          </motion.div>

          <p className="font-mono text-sm uppercase tracking-widest text-[#22D3EE]">
            {dateInput}
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
            {LOADING_STAGES[loadingStage]}
          </h2>

          <div className="mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-[#17172B]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#22D3EE] to-[#EC4899] transition-all duration-300"
              style={{ width: `${((loadingStage + 1) / LOADING_STAGES.length) * 100}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setSkipAnimation(true)}
            className="mt-6 text-xs text-[#94A3B8] underline hover:text-white"
          >
            Skip reveal animation
          </button>
        </div>
      )}

      <GlassCard className={compact ? "gradient-border p-6 sm:p-7" : "gradient-border mx-auto max-w-2xl p-6 sm:p-10"}>
        <div className={compact ? "mb-5 space-y-1.5" : "mb-8 space-y-2"}>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#22D3EE]">
            Instant Birthday Report
          </p>
          {compact ? (
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Discover your birthday rarity
            </h2>
          ) : (
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Discover your birthday rarity
            </h1>
          )}
          <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            Enter your display name, birth date, and comparison country to generate your
            personalized report and shareable identity card.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="displayName" className="block text-sm font-medium">
              Name or Display Name <span className="text-[#EC4899]">*</span>
            </label>
            <Input
              id="displayName"
              name="displayName"
              type="text"
              maxLength={50}
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Deepak or First Name"
              aria-describedby="name-help"
            />
            <div className="flex justify-between text-xs text-[var(--text-secondary)]" id="name-help">
              <span>First name or nickname works great—no legal name required.</span>
              <span className="font-mono">{displayName.length}/50</span>
            </div>
          </div>

          {/* Single Date of Birth Input */}
          <div className="space-y-1.5">
            <label htmlFor="dobPicker" className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4 text-[#22D3EE]" />
              <span>
                Date of Birth <span className="text-[#EC4899]">*</span>
              </span>
            </label>
            <Input
              id="dobPicker"
              type="date"
              min="1900-01-01"
              max={todayMax}
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              required
            />
            {!dobValidation.valid ? (
              <p className="flex items-center gap-1.5 text-xs text-[#EF4444]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{dobValidation.error}</span>
              </p>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Supports leap-year dates (February 29) and prevents future dates.
              </p>
            )}
          </div>

          {/* Country */}
          <div className="space-y-1.5">
            <label htmlFor="country-select" className="block text-sm font-medium">
              Country / Territory <span className="text-[#EC4899]">*</span>
            </label>
            <CountrySelector
              id="country-select"
              value={countryCode}
              onChange={setCountryCode}
            />
            <p className="text-xs text-[var(--text-secondary)]">
              Represents your comparison region, not verified citizenship.
            </p>
          </div>

          {/* Optional Consent */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Optional Storage &amp; Privacy Consent</span>
            </div>

            {estimatedMinor ? (
              <p className="text-xs leading-relaxed text-amber-300">
                Age-appropriate privacy protection active: because the entered birth date indicates
                age under 13, BornRare generates your report locally without storing identifiable
                details.
              </p>
            ) : (
              <>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={storageConsent}
                    onChange={(e) => setStorageConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[var(--border-subtle)] accent-[#8B5CF6]"
                  />
                  <span className="text-xs leading-relaxed text-[var(--text-primary)]">
                    I agree to allow BornRare to securely store my name, date of birth, country,
                    and generated analytics.
                  </span>
                </label>

                <AnimatePresence initial={false}>
                  {storageConsent && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="ml-7 space-y-2 overflow-hidden border-l border-[#8B5CF6]/40 pl-3"
                    >
                      <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={optInLeaderboard}
                          onChange={(e) => setOptInLeaderboard(e.target.checked)}
                          className="h-4 w-4 rounded accent-[#22D3EE]"
                        />
                        <span>Feature my rarity score on the public Community Leaderboard (no birth year shown)</span>
                      </label>

                      {optInLeaderboard && (
                        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                          <input
                            type="checkbox"
                            checked={leaderboardAnonymous}
                            onChange={(e) => setLeaderboardAnonymous(e.target.checked)}
                            className="h-4 w-4 rounded accent-[#22D3EE]"
                          />
                          <span>Display me anonymously as “Anonymous Voyager”</span>
                        </label>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
              <span>
                You can generate full results without storage consent.{" "}
                <Link href="/privacy" className="text-[#22D3EE] underline">
                  Privacy Policy
                </Link>
              </span>
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-sm text-[#FCA5A5]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            Reveal My Birthday Identity
          </Button>
        </form>
      </GlassCard>
    </>
  );
}
