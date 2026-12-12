"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import { Calendar, Flame, Gem, Sparkles, Trophy, Users } from "lucide-react";
import type { PublicCardPayload } from "@/types/bornrare";
import { CARD_THEMES } from "@/lib/card-generator/themes";
import { cn } from "@/lib/utils";

interface IdentityCardProps {
  payload: PublicCardPayload;
  qrTargetUrl?: string;
  isDemo?: boolean;
  compact?: boolean;
  className?: string;
  cardRef?: React.Ref<HTMLDivElement>;
}

export function IdentityCard({
  payload,
  qrTargetUrl = "https://bornrare.app",
  isDemo = false,
  compact = false,
  className,
  cardRef,
}: IdentityCardProps) {
  const theme = CARD_THEMES[payload.theme] ?? CARD_THEMES["cosmic-purple"];
  const accent = payload.accentColor || theme.accentDefault;
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!payload.showQrCode) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(qrTargetUrl, {
      margin: 1,
      width: 140,
      color: {
        dark: "#0F172A",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [payload.showQrCode, qrTargetUrl]);

  const showStat = (key: string) =>
    payload.selectedStats.length === 0 || payload.selectedStats.includes(key);

  const scoreVal = payload.rarityScore ?? 0;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - scoreVal / 100);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: theme.backgroundGradient,
        borderColor: theme.borderColor,
        color: theme.textPrimary,
      }}
      className={cn(
        "card-shimmer relative overflow-hidden rounded-[26px] border p-6 shadow-[0_24px_70px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-1 sm:p-7",
        className
      )}
    >
      {/* Subtle diagonal shimmer sweep on hover */}
      <div
        aria-hidden="true"
        className="card-shimmer-beam pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[140%] bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />
      {/* Subtle geometric dot matrix & aura glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${payload.auraColors[0]}, ${payload.auraColors[1]}, transparent)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full opacity-25 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${payload.auraColors[2]}, transparent)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />

      <div className="relative z-10 flex flex-col justify-between gap-5">
        {/* Top Brand + Tier Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
              style={{
                background: `linear-gradient(135deg, ${accent}, ${payload.auraColors[2] ?? accent})`,
              }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold uppercase tracking-wider leading-none">
                BornRare
              </p>
              <p
                style={{ color: theme.textMuted }}
                className="mt-1 text-[11px] font-medium leading-none"
              >
                {payload.symbolicTitle || "Birthday Identity Pass"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isDemo && (
              <span className="inline-flex h-6 items-center rounded-full border border-amber-400/60 bg-amber-500/20 px-2.5 text-[10px] font-semibold uppercase leading-none tracking-wider text-amber-300">
                Sample Demo Data
              </span>
            )}
            {payload.rarityBadge && (
              <span
                className="inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-bold leading-none tracking-wide"
                style={{
                  borderColor: `${accent}80`,
                  backgroundColor: `${accent}26`,
                  color: theme.textPrimary,
                }}
              >
                <Trophy className="h-3 w-3" style={{ color: accent }} />
                {payload.rarityBadge}
              </span>
            )}
          </div>
        </div>

        {/* Hero Identity Strip + Circular Score Ring */}
        <div
          style={{
            backgroundColor: theme.statBg,
            borderColor: theme.statBorder,
          }}
          className="flex items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5"
        >
          <div className="min-w-0 space-y-2">
            <h3 className="truncate font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {payload.showName ? payload.displayName : "Cosmic Voyager"}
            </h3>
            <div
              style={{ color: theme.textMuted }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium leading-snug"
            >
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                <Calendar className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                {!payload.hideFullBirthday ? payload.birthdayLabel : "Birthday Private"}
              </span>
              {payload.showCountry && payload.countryName && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>
                    {payload.countryFlag} {payload.countryName}
                  </span>
                </>
              )}
              {!payload.hideAge && typeof payload.ageYears === "number" && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="font-mono text-xs">Age {payload.ageYears}</span>
                </>
              )}
            </div>

            {typeof payload.rarityRank === "number" && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span
                  style={{
                    backgroundColor: `${accent}22`,
                    borderColor: `${accent}55`,
                    color: theme.textPrimary,
                  }}
                  className="inline-flex h-6 items-center rounded-lg border px-2 font-mono text-[11px] font-semibold leading-none"
                >
                  Rank #{payload.rarityRank} / {payload.eligibleDays ?? 366} days
                </span>
                {typeof payload.daysUntilBirthday === "number" && (
                  <span
                    style={{
                      backgroundColor: theme.statBg,
                      borderColor: theme.statBorder,
                      color: theme.textMuted,
                    }}
                    className="inline-flex h-6 items-center rounded-lg border px-2 font-mono text-[11px] leading-none"
                  >
                    {payload.daysUntilBirthday === 0
                      ? "Birthday Today!"
                      : `${payload.daysUntilBirthday}d to next birthday`}
                  </span>
                )}
              </div>
            )}
          </div>

          {showStat("score") && (
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.16"
                  strokeWidth="6.5"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke={accent}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: strokeOffset }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className="font-mono text-2xl font-bold leading-none"
                  style={{ color: accent }}
                >
                  {payload.rarityScore !== null ? payload.rarityScore : "—"}
                </span>
                <span
                  style={{ color: theme.textMuted }}
                  className="mt-1 text-[9px] font-bold uppercase leading-none tracking-wider"
                >
                  / 100
                </span>
              </div>
            </div>
          )}
        </div>

        {/* High-Curiosity Stat Grid */}
        <div className={cn("grid gap-3", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>
          {showStat("percentile") && (
            <div
              style={{ backgroundColor: theme.statBg, borderColor: theme.statBorder }}
              className="rounded-2xl border p-3.5"
            >
              <p
                style={{ color: theme.textMuted }}
                className="text-[10px] font-semibold uppercase leading-none tracking-wider"
              >
                Rarity Percentile
              </p>
              <p className="mt-2 font-mono text-lg font-bold leading-none">
                {payload.rarityPercentile !== null
                  ? `Top ${(100 - payload.rarityPercentile).toFixed(1)}%`
                  : "N/A"}
              </p>
              <p style={{ color: theme.textMuted }} className="mt-1.5 font-mono text-[10px] leading-none">
                {payload.rarityPercentile !== null ? `${payload.rarityPercentile.toFixed(1)}th pct` : ""}
              </p>
            </div>
          )}

          {showStat("frequency") && (
            <div
              style={{ backgroundColor: theme.statBg, borderColor: theme.statBorder }}
              className="rounded-2xl border p-3.5"
            >
              <p
                style={{ color: theme.textMuted }}
                className="flex items-center gap-1 text-[10px] font-semibold uppercase leading-none tracking-wider"
              >
                <Users className="h-3 w-3" style={{ color: accent }} />
                Birthday Twins
              </p>
              <p className="mt-2 font-mono text-lg font-bold leading-none">
                {typeof payload.sameDayBirths === "number"
                  ? payload.sameDayBirths.toLocaleString("en-US")
                  : payload.birthdayFrequencyPercent !== null
                    ? `${payload.birthdayFrequencyPercent.toFixed(3)}%`
                    : "N/A"}
              </p>
              <p style={{ color: theme.textMuted }} className="mt-1.5 font-mono text-[10px] leading-none">
                {payload.birthdayFrequencyPercent !== null
                  ? `${payload.birthdayFrequencyPercent.toFixed(4)}% share`
                  : "Observed births"}
              </p>
            </div>
          )}

          {showStat("weekday") && (
            <div
              style={{ backgroundColor: theme.statBg, borderColor: theme.statBorder }}
              className="rounded-2xl border p-3.5"
            >
              <p
                style={{ color: theme.textMuted }}
                className="text-[10px] font-semibold uppercase leading-none tracking-wider"
              >
                Born On
              </p>
              <p className="mt-2 font-display text-base font-bold leading-none">
                {payload.weekdayAtBirth}
              </p>
              {payload.zodiacLabel && (
                <p style={{ color: theme.textMuted }} className="mt-1.5 text-[11px] leading-none">
                  {payload.zodiacLabel}
                </p>
              )}
            </div>
          )}

          {showStat("generation") && (
            <div
              style={{ backgroundColor: theme.statBg, borderColor: theme.statBorder }}
              className="rounded-2xl border p-3.5"
            >
              <p
                style={{ color: theme.textMuted }}
                className="flex items-center gap-1 text-[10px] font-semibold uppercase leading-none tracking-wider"
              >
                <Gem className="h-3 w-3" style={{ color: accent }} />
                Cohort &amp; Stone
              </p>
              <p className="mt-2 font-display text-sm font-bold leading-none">
                {payload.generation}
              </p>
              {payload.birthstone && (
                <p style={{ color: theme.textMuted }} className="mt-1.5 text-[11px] leading-none truncate">
                  {payload.birthstone}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Aura Signature Banner */}
        {showStat("aura") && (
          <div
            style={{ backgroundColor: theme.statBg, borderColor: theme.statBorder }}
            className="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-8 w-8 shrink-0 rounded-full border border-white/25 shadow-md"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${payload.auraColors[0]}, ${payload.auraColors[1]}, ${payload.auraColors[2]})`,
                }}
              />
              <div>
                <p
                  style={{ color: theme.textMuted }}
                  className="flex items-center gap-1 text-[10px] font-semibold uppercase leading-none tracking-wider"
                >
                  <Flame className="h-3 w-3" style={{ color: payload.auraColors[0] }} />
                  Birthday Aura Signature
                </p>
                <p className="mt-1.5 font-display text-sm font-bold leading-none">
                  {payload.auraTitle}
                </p>
              </div>
            </div>

            <div
              className="h-3.5 w-24 shrink-0 rounded-full border border-white/20"
              style={{
                background: `linear-gradient(90deg, ${payload.auraColors[0]}, ${payload.auraColors[1]}, ${payload.auraColors[2]})`,
              }}
            />
          </div>
        )}

        {/* Quote + High-Contrast QR CTA Footer */}
        <div
          style={{ borderColor: theme.statBorder }}
          className="flex items-end justify-between gap-4 border-t pt-4"
        >
          <div className="space-y-2">
            <p style={{ color: theme.textMuted }} className="text-xs italic leading-relaxed">
              “{payload.quote}”
            </p>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider leading-none">
              <span style={{ color: accent }}>Think yours is rarer?</span>{" "}
              <span style={{ color: theme.textMuted }}>
                Check at bornrare.app • {payload.datasetScopeLabel}
              </span>
            </p>
          </div>
          {payload.showQrCode && qrDataUrl && (
            <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-md">
              <img
                src={qrDataUrl}
                alt="QR code linking to BornRare card"
                className="h-14 w-14 rounded"
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
