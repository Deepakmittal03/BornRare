"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { Button, GlassCard } from "@/components/ui/primitives";
import { IdentityCard } from "./IdentityCard";
import { SocialSharePanel } from "./SocialSharePanel";
import {
  CARD_THEMES,
  EXPORT_DIMENSION_PRESETS,
} from "@/lib/card-generator/themes";
import type {
  BirthdayAnalysisResult,
  CardThemeId,
  ExportDimensionPreset,
  PublicCardPayload,
} from "@/types/bornrare";
import { cn } from "@/lib/utils";

const STAT_OPTIONS = [
  { key: "score", label: "Rarity Score" },
  { key: "percentile", label: "Percentile" },
  { key: "frequency", label: "Frequency" },
  { key: "weekday", label: "Birth Weekday" },
  { key: "generation", label: "Generation" },
  { key: "aura", label: "Birthday Aura" },
];

export function buildInitialCardPayload(analysis: BirthdayAnalysisResult): PublicCardPayload {
  const defaultTheme: CardThemeId = analysis.isBirthdayToday
    ? "birthday-special"
    : "cosmic-purple";
  return {
    displayName: analysis.user.displayName,
    showName: true,
    countryCode: analysis.user.countryCode,
    countryName: analysis.user.countryName,
    countryFlag: analysis.user.countryFlag,
    showCountry: true,
    birthdayLabel: `${analysis.calendarFacts.birthMonthName} ${analysis.user.birthDay}`,
    hideYear: true,
    hideFullBirthday: false,
    hideAge: true,
    ageYears: analysis.lifeStats.ageYears,
    rarityScore: analysis.primaryRarity.rarityScore,
    rarityPercentile: analysis.primaryRarity.rarityPercentile,
    rarityRank: analysis.primaryRarity.rarityRank,
    eligibleDays: analysis.primaryRarity.eligibleDayCount,
    sameDayBirths: analysis.birthdayTwins.sameDayMonth.estimatedBirthsInDataset,
    daysUntilBirthday: analysis.countdown.daysUntil,
    birthdayFrequencyPercent: analysis.primaryRarity.normalizedFrequencyPercent,
    rarityBadge: analysis.primaryRarity.rarityBadge,
    weekdayAtBirth: analysis.calendarFacts.weekdayAtBirth,
    generation: analysis.calendarFacts.generation,
    zodiacLabel: `${analysis.identity.westernZodiac.symbol} ${analysis.identity.westernZodiac.sign}`,
    birthstone: analysis.identity.birthstone,
    symbolicTitle: analysis.identity.symbolicTitle,
    quote: analysis.identity.quote,
    datasetScopeLabel: analysis.primaryRarity.scopeLabel,
    auraTitle: analysis.identity.aura.title,
    auraColors: analysis.identity.aura.colors,
    theme: defaultTheme,
    accentColor: CARD_THEMES[defaultTheme].accentDefault,
    showQrCode: true,
    selectedStats: ["score", "percentile", "frequency", "weekday", "generation", "aura"],
  };
}

export function CardStudio() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [analysis, setAnalysis] = useState<BirthdayAnalysisResult | null>(null);
  const [payload, setPayload] = useState<PublicCardPayload | null>(null);
  const [preset, setPreset] = useState<ExportDimensionPreset>("universal");
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("bornrare_latest_analysis");
      if (raw) {
        const parsed = JSON.parse(raw) as BirthdayAnalysisResult;
        setAnalysis(parsed);
        setPayload(buildInitialCardPayload(parsed));
      }
    } catch {
      // ignore
    }
  }, []);

  if (!analysis || !payload) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <GlassCard className="space-y-4 p-8">
          <Sparkles className="mx-auto h-10 w-10 text-[#8B5CF6]" />
          <h1 className="font-display text-2xl font-bold">Customize Your Card</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate your birthday analysis first so we can personalize your identity card.
          </p>
          <Link href="/discover" className="inline-block">
            <Button>Discover My Rarity</Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const effectiveBirthdayLabel = payload.hideYear
    ? `${analysis.calendarFacts.birthMonthName} ${analysis.user.birthDay}`
    : `${analysis.calendarFacts.birthMonthName} ${analysis.user.birthDay}, ${analysis.user.birthYear}`;

  const renderedPayload: PublicCardPayload = {
    ...payload,
    birthdayLabel: effectiveBirthdayLabel,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold">Card Customization &amp; Sharing Studio</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Style your birthday identity card, set privacy defaults, and share directly to X, LinkedIn, or Instagram.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/results">
            <Button variant="secondary" size="sm">Back to Report</Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPayload(buildInitialCardPayload(analysis))}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <GlassCard className="space-y-6 lg:col-span-5">
          {/* Theme Picker */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Card Theme
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CARD_THEMES) as CardThemeId[]).map((id) => {
                if (id === "birthday-special" && !analysis.isBirthdayToday) {
                  return null;
                }
                const t = CARD_THEMES[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setPayload((p) =>
                        p ? { ...p, theme: id, accentColor: t.accentDefault } : p
                      )
                    }
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-left text-xs leading-none transition-colors",
                      payload.theme === id
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 font-semibold"
                        : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[#8B5CF6]/50"
                    )}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Color */}
          <div className="space-y-2">
            <label htmlFor="accentColor" className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Accent Color
            </label>
            <div className="flex items-center gap-3">
              <input
                id="accentColor"
                type="color"
                value={payload.accentColor}
                onChange={(e) =>
                  setPayload((p) => (p ? { ...p, accentColor: e.target.value } : p))
                }
                className="h-10 w-14 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-transparent"
              />
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {payload.accentColor}
              </span>
            </div>
          </div>

          {/* Privacy Toggles */}
          <div className="space-y-2.5">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy Controls (Safe Defaults Active)
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { key: "showName", label: "Show Display Name" },
                { key: "showCountry", label: "Show Country" },
                { key: "hideYear", label: "Hide Birth Year" },
                { key: "hideAge", label: "Hide Exact Age" },
                { key: "hideFullBirthday", label: "Hide Full Birthday" },
                { key: "showQrCode", label: "Include QR Code" },
              ].map((toggle) => {
                const checked = Boolean(payload[toggle.key as keyof PublicCardPayload]);
                return (
                  <label
                    key={toggle.key}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setPayload((p) =>
                          p ? { ...p, [toggle.key]: e.target.checked } : p
                        )
                      }
                      className="accent-[#8B5CF6]"
                    />
                    <span>{toggle.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Stat visibility */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Displayed Statistics
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {STAT_OPTIONS.map((opt) => {
                const active = payload.selectedStats.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() =>
                      setPayload((p) => {
                        if (!p) return p;
                        const next = active
                          ? p.selectedStats.filter((k) => k !== opt.key)
                          : [...p.selectedStats, opt.key];
                        return { ...p, selectedStats: next };
                      })
                    }
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs leading-none",
                      active
                        ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export Presets */}
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Export Format &amp; Platform Size
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Export dimension preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value as ExportDimensionPreset)}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 text-xs"
              >
                {(Object.keys(EXPORT_DIMENSION_PRESETS) as ExportDimensionPreset[]).map((k) => {
                  const p = EXPORT_DIMENSION_PRESETS[k];
                  return (
                    <option key={k} value={k}>
                      {p.label} ({p.width}×{p.height})
                    </option>
                  );
                })}
              </select>

              <select
                aria-label="Export file format"
                value={format}
                onChange={(e) => setFormat(e.target.value as "png" | "jpeg" | "webp")}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 text-xs"
              >
                <option value="png">High-Res PNG</option>
                <option value="jpeg">JPEG</option>
                <option value="webp">WebP</option>
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Live Preview + Social Share */}
        <div className="space-y-6 lg:col-span-7">
          <IdentityCard
            cardRef={cardRef}
            payload={renderedPayload}
            qrTargetUrl={shareUrl || "https://bornrare.app"}
          />

          <GlassCard className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold">Share Your Birthday Identity</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Public share links use opaque random tokens and never contain your date of birth in the URL.
              </p>
            </div>
            <SocialSharePanel
              analysis={analysis}
              payload={renderedPayload}
              cardRef={cardRef}
              preset={preset}
              format={format}
              onShareUrlChange={setShareUrl}
            />
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
