"use client";

import React, { useRef, useState } from "react";
import confetti from "canvas-confetti";
import { toPng } from "html-to-image";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, Download, Share2, Sparkles, Swords, Trophy } from "lucide-react";
import { Button, GlassCard, Input, RarityBadgePill } from "@/components/ui/primitives";
import { CountrySelector } from "@/components/forms/CountrySelector";
import type { BirthdayAnalysisResult } from "@/types/bornrare";

interface BattleResponse {
  personA: BirthdayAnalysisResult;
  personB: BirthdayAnalysisResult;
  comparisonScope: string;
  winner: "A" | "B" | "tie" | "incomparable";
  winnerSummary: string;
  ageDifferenceDays: number;
  ageDifferenceYearsApprox: number;
  auraCompatibility: { score: number; note: string };
}

export function BattleExperience() {
  const battleCardRef = useRef<HTMLDivElement | null>(null);
  const [nameA, setNameA] = useState("");
  const [dobA, setDobA] = useState("1997-12-25");
  const [countryA, setCountryA] = useState("US");

  const [nameB, setNameB] = useState("");
  const [dobB, setDobB] = useState("1999-09-09");
  const [countryB, setCountryB] = useState("GB");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BattleResponse | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const todayMax = new Date().toISOString().slice(0, 10);

  const handleBattle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!nameA.trim() || !nameB.trim()) {
      setError("Please enter display names for both contenders.");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch("/api/battle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personA: { displayName: nameA.trim(), dateOfBirth: dobA, countryCode: countryA },
          personB: { displayName: nameB.trim(), dateOfBirth: dobB, countryCode: countryB },
        }),
      });
      const data = (await resp.json()) as BattleResponse & { error?: string };
      if (!resp.ok) {
        setError(data.error || "Unable to compare birthdays.");
        return;
      }
      setResult(data);
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      } catch {
        // ignore headless
      }
    } catch {
      setError("Network error while running Birthday Battle.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBattleCard = async () => {
    if (!battleCardRef.current) return;
    try {
      const url = await toPng(battleCardRef.current, { pixelRatio: 2 });
      const a = document.createElement("a");
      a.href = url;
      a.download = "bornrare-birthday-battle.png";
      a.click();
    } catch {
      // ignore
    }
  };

  const chartData = result
    ? [
        {
          name: result.personA.user.displayName,
          score: result.personA.referenceRarity.rarityScore ?? 0,
          percentile: result.personA.referenceRarity.rarityPercentile ?? 0,
        },
        {
          name: result.personB.user.displayName,
          score: result.personB.referenceRarity.rarityScore ?? 0,
          percentile: result.personB.referenceRarity.rarityPercentile ?? 0,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3.5 py-1 text-xs font-semibold text-[#F472B6]">
          <Swords className="h-3.5 w-3.5" />
          Head-to-Head Rarity Comparison
        </div>
        <h1 className="font-display text-3xl font-bold sm:text-5xl">Birthday Battle</h1>
        <p className="mx-auto max-w-2xl text-sm text-[var(--text-secondary)]">
          Compare two birthdays fairly using the exact same reference dataset scope. Neither
          person&apos;s birth details are stored during Battle comparisons.
        </p>
      </div>

      <form onSubmit={handleBattle} className="space-y-6">
        <div className="grid items-stretch gap-6 lg:grid-cols-11">
          {/* Person A */}
          <GlassCard className="space-y-4 lg:col-span-5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
              Contender A
            </p>
            <div className="space-y-2">
              <label htmlFor="nameA" className="text-xs font-medium">Display Name</label>
              <Input
                id="nameA"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                maxLength={50}
                placeholder="e.g., Maya"
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="dobA" className="text-xs font-medium">Date of Birth</label>
              <Input
                id="dobA"
                type="date"
                min="1900-01-01"
                max={todayMax}
                value={dobA}
                onChange={(e) => setDobA(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <span className="block text-xs font-medium">Comparison Country</span>
              <CountrySelector value={countryA} onChange={setCountryA} />
            </div>
          </GlassCard>

          {/* VS */}
          <div className="flex items-center justify-center lg:col-span-1">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EC4899]/50 bg-gradient-to-br from-[#8B5CF6]/30 to-[#EC4899]/30 font-display text-xl font-bold text-white shadow-lg">
              VS
            </div>
          </div>

          {/* Person B */}
          <GlassCard className="space-y-4 lg:col-span-5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
              Contender B
            </p>
            <div className="space-y-2">
              <label htmlFor="nameB" className="text-xs font-medium">Display Name</label>
              <Input
                id="nameB"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                maxLength={50}
                placeholder="e.g., Jordan"
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="dobB" className="text-xs font-medium">Date of Birth</label>
              <Input
                id="dobB"
                type="date"
                min="1900-01-01"
                max={todayMax}
                value={dobB}
                onChange={(e) => setDobB(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <span className="block text-xs font-medium">Comparison Country</span>
              <CountrySelector value={countryB} onChange={setCountryB} />
            </div>
          </GlassCard>
        </div>

        {error && (
          <div className="mx-auto flex max-w-xl items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="text-center">
          <Button type="submit" size="lg" disabled={loading}>
            <Swords className="h-4 w-4" />
            {loading ? "Comparing Statistics..." : "Start Birthday Battle"}
          </Button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          <div ref={battleCardRef} className="glass-card gradient-border space-y-6 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <Trophy className="h-7 w-7 text-[#FBBF24]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
                    Battle Verdict ({result.comparisonScope})
                  </p>
                  <h2 className="font-display text-xl font-bold sm:text-2xl">
                    {result.winnerSummary}
                  </h2>
                </div>
              </div>
              <div className="rounded-xl border border-[#EC4899]/30 bg-[#EC4899]/10 px-4 py-2 text-center">
                <p className="text-[11px] text-[var(--text-secondary)]">Aura Match (Entertainment)</p>
                <p className="font-mono text-xl font-bold text-[#F472B6]">
                  {result.auraCompatibility.score}%
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                { key: "A", data: result.personA, isWinner: result.winner === "A" },
                { key: "B", data: result.personB, isWinner: result.winner === "B" },
              ].map(({ key, data, isWinner }) => (
                <div
                  key={key}
                  className={`rounded-2xl border p-5 ${
                    isWinner
                      ? "border-[#FBBF24]/60 bg-[#FBBF24]/5"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold">
                      {data.user.countryFlag} {data.user.displayName}
                    </h3>
                    <RarityBadgePill badge={data.referenceRarity.rarityBadge} />
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {data.calendarFacts.birthMonthName} {data.user.birthDay} •{" "}
                    {data.calendarFacts.weekdayAtBirth} • {data.identity.aura.title}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
                      <p className="text-[10px] text-[var(--text-secondary)]">Score</p>
                      <p className="font-mono text-lg font-bold text-[#FBBF24]">
                        {data.referenceRarity.rarityScore}/100
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
                      <p className="text-[10px] text-[var(--text-secondary)]">Rank</p>
                      <p className="font-mono text-lg font-bold">
                        #{data.referenceRarity.rarityRank}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5">
                      <p className="text-[10px] text-[var(--text-secondary)]">Next Bday</p>
                      <p className="font-mono text-lg font-bold text-[#22D3EE]">
                        {data.countdown.daysUntil}d
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3 text-xs text-[var(--text-secondary)]">
              <span>
                Age gap:{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {result.ageDifferenceDays.toLocaleString("en-US")} days
                </strong>{" "}
                (~{result.ageDifferenceYearsApprox} years)
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-[#F472B6]" />
                {result.auraCompatibility.note}
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#17172B",
                      borderColor: "#292940",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="score" name="Rarity Score" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={handleDownloadBattleCard}>
              <Download className="h-4 w-4" />
              Download Battle Card
            </Button>
            <Button
              onClick={() => {
                navigator.clipboard.writeText(
                  `${result.winnerSummary} Compare your birthdays at https://www.bornrare.cv/`
                );
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 2000);
              }}
            >
              <Share2 className="h-4 w-4" />
              {copiedShare ? "Verdict Copied!" : "Copy Battle Result"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
