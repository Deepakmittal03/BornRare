"use client";

import React, { useState } from "react";
import { toJpeg, toPng } from "html-to-image";
import {
  Check,
  Copy,
  Download,
  Instagram,
  Link2,
  Linkedin,
  Share2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";
import type { BirthdayAnalysisResult, ExportDimensionPreset, PublicCardPayload } from "@/types/bornrare";
import { EXPORT_DIMENSION_PRESETS } from "@/lib/card-generator/themes";

const PUBLIC_SITE_URL = "https://www.bornrare.cv/";

type PostStyle = "viral" | "aesthetic" | "minimal";

interface PostToggleOptions {
  score: boolean;
  rank: boolean;
  weekday: boolean;
  aura: boolean;
  generation: boolean;
  emojis: boolean;
  hashtags: boolean;
}

interface SocialSharePanelProps {
  analysis: BirthdayAnalysisResult;
  payload: PublicCardPayload;
  cardRef: React.RefObject<HTMLDivElement | null>;
  preset?: ExportDimensionPreset;
  format?: "png" | "jpeg" | "webp";
  onShareUrlChange?: (url: string | null) => void;
}

export function SocialSharePanel({
  analysis,
  payload,
  cardRef,
  preset = "universal",
  format = "png",
  onShareUrlChange,
}: SocialSharePanelProps) {
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareDeletionToken, setShareDeletionToken] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [instagramGuideOpen, setInstagramGuideOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [postStyle, setPostStyle] = useState<PostStyle>("viral");
  const [postToggles, setPostToggles] = useState<PostToggleOptions>({
    score: true,
    rank: true,
    weekday: true,
    aura: true,
    generation: false,
    emojis: true,
    hashtags: true,
  });

  const togglePostOption = (key: keyof PostToggleOptions) => {
    setPostToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const buildPostBody = () => {
    const e = postToggles.emojis;
    const score = analysis.primaryRarity.rarityScore;
    const badge = analysis.primaryRarity.rarityBadge;
    const rank = analysis.primaryRarity.rarityRank;
    const eligible = analysis.primaryRarity.eligibleDayCount || 366;
    const pct = analysis.primaryRarity.rarityPercentile;
    const weekday = analysis.calendarFacts.weekdayAtBirth;
    const aura = analysis.identity.aura.title;
    const zodiac = `${analysis.identity.westernZodiac.symbol} ${analysis.identity.westernZodiac.sign}`;
    const generation = analysis.calendarFacts.generation;

    const header =
      postStyle === "minimal"
        ? `${e ? "✨ " : ""}My BornRare Birthday Identity`
        : postStyle === "aesthetic"
          ? `${e ? "🌌 " : ""}My birthday has a story of its own`
          : `${e ? "✨ " : ""}Just unlocked my BornRare Birthday Identity!`;

    const lines: string[] = [];

    if (postStyle === "minimal") {
      const chips: string[] = [];
      if (postToggles.score && score !== null) {
        chips.push(`${e ? "🏆 " : ""}${score}/100 (${badge})`);
      }
      if (postToggles.rank && rank !== null) {
        chips.push(`${e ? "📊 " : ""}#${rank}/${eligible}`);
      }
      if (postToggles.weekday) {
        chips.push(`${e ? "🗓️ " : ""}${weekday}`);
      }
      if (postToggles.aura) {
        chips.push(`${e ? "🔮 " : ""}${aura}`);
      }
      if (postToggles.generation) {
        chips.push(`${e ? "🧬 " : ""}${generation}`);
      }
      if (chips.length > 0) lines.push(chips.join(" • "));
    } else {
      if (postToggles.score && score !== null) {
        lines.push(`${e ? "🏆 " : "• "}Rarity: ${score}/100 (${badge})`);
      }
      if (postToggles.rank && rank !== null) {
        const pctPart = pct !== null ? ` (${pct.toFixed(1)}%)` : "";
        lines.push(`${e ? "📊 " : "• "}Rank: #${rank}/${eligible}${pctPart}`);
      }
      if (postToggles.weekday) {
        lines.push(
          `${e ? "🗓️ " : "• "}${postStyle === "aesthetic" ? `Arrived on a ${weekday}` : `Born on: ${weekday}`}`
        );
      }
      if (postToggles.aura) {
        lines.push(
          `${e ? "🔮 " : "• "}${postStyle === "aesthetic" ? `${aura} • ${zodiac}` : `Aura: ${aura} • ${zodiac}`}`
        );
      }
      if (postToggles.generation) {
        lines.push(`${e ? "🧬 " : "• "}Era: ${generation}`);
      }
    }

    const cta =
      postStyle === "minimal"
        ? `Check yours${e ? " 👇" : ":"}`
        : postStyle === "aesthetic"
          ? `Unlock yours${e ? " ✨👇" : ":"}`
          : `Think yours is rarer? Check here${e ? " 👇" : ":"}`;

    return [header, lines.length > 0 ? lines.join("\n") : null, cta]
      .filter(Boolean)
      .join("\n\n");
  };

  const buildCaption = (link?: string | null) => {
    const targetLink = link || PUBLIC_SITE_URL;
    const body = buildPostBody();
    const tags = postToggles.hashtags ? "\n\n#BornRare #BirthdayRarity" : "";
    return `${body}\n${targetLink}${tags}`;
  };

  const postBodyPreview = buildPostBody();
  const fullPostPreview = buildCaption(PUBLIC_SITE_URL);
  const estimatedXChars =
    postBodyPreview.length + 24 + (postToggles.hashtags ? 26 : 0);

  const renderCardBlob = async (
    targetPreset: ExportDimensionPreset = preset,
    targetFormat: "png" | "jpeg" | "webp" = format
  ): Promise<{ blob: Blob; filename: string } | null> => {
    if (!cardRef.current) return null;
    const dim = EXPORT_DIMENSION_PRESETS[targetPreset];

    try {
      const dataUrl =
        targetFormat === "jpeg"
          ? await toJpeg(cardRef.current, { pixelRatio: 2, quality: 0.95 })
          : await toPng(cardRef.current, { pixelRatio: 2 });

      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("Image load failed"));
      });

      const canvas = document.createElement("canvas");
      canvas.width = dim.width;
      canvas.height = dim.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.fillStyle = "#080811";
      ctx.fillRect(0, 0, dim.width, dim.height);

      const pad = Math.round(Math.min(dim.width, dim.height) * 0.06);
      const maxW = dim.width - pad * 2;
      const maxH = dim.height - pad * 2;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(img, (dim.width - drawW) / 2, (dim.height - drawH) / 2, drawW, drawH);

      const mime =
        targetFormat === "jpeg"
          ? "image/jpeg"
          : targetFormat === "webp"
            ? "image/webp"
            : "image/png";

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), mime, 0.94)
      );
      if (!blob) return null;

      return { blob, filename: `bornrare-${targetPreset}.${targetFormat}` };
    } catch {
      return null;
    }
  };

  const ensureShareUrl = async (): Promise<string | null> => {
    if (shareUrl) return shareUrl;
    setPublishing(true);
    setStatusMsg(null);
    try {
      const resp = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: analysis.submissionId,
          theme: payload.theme,
          approvedPublicPayload: payload,
        }),
      });
      const data = (await resp.json()) as {
        shareToken?: string;
        shareUrl?: string;
        deletionToken?: string;
        error?: string;
      };
      if (!resp.ok || !data.shareUrl) {
        setStatusMsg(data.error || "Unable to create share link.");
        return null;
      }
      setShareUrl(data.shareUrl);
      setShareToken(data.shareToken ?? null);
      setShareDeletionToken(data.deletionToken ?? null);
      onShareUrlChange?.(data.shareUrl);
      return data.shareUrl;
    } catch {
      setStatusMsg("Network error creating share link.");
      return null;
    } finally {
      setPublishing(false);
    }
  };

  const handleDownload = async (
    targetPreset: ExportDimensionPreset = preset,
    targetFormat: "png" | "jpeg" | "webp" = format
  ) => {
    setExporting(true);
    setStatusMsg(null);
    const rendered = await renderCardBlob(targetPreset, targetFormat);
    if (rendered) {
      const url = URL.createObjectURL(rendered.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = rendered.filename;
      a.click();
      URL.revokeObjectURL(url);
      const dim = EXPORT_DIMENSION_PRESETS[targetPreset];
      setStatusMsg(`Downloaded ${rendered.filename} (${dim.width}×${dim.height}).`);
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anonymousSessionId: analysis.analysisId,
          eventType: "card_downloaded",
          countryCode: analysis.user.countryCode,
          platform: targetPreset,
        }),
      }).catch(() => {});
    } else if (shareToken) {
      window.open(`/api/cards/${shareToken}/image`, "_blank");
      setStatusMsg("Opened server-side PNG card fallback.");
    } else {
      setStatusMsg("Unable to render image in this browser. Create a public link to use server fallback.");
    }
    setExporting(false);
  };

  const trackShareClick = (platform: string) => {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anonymousSessionId: analysis.analysisId,
        eventType: "share_clicked",
        countryCode: analysis.user.countryCode,
        platform,
      }),
    }).catch(() => {});
  };

  const copyCardImageToClipboard = async (targetPreset: ExportDimensionPreset): Promise<boolean> => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof ClipboardItem === "undefined"
    ) {
      return false;
    }
    try {
      const item = new ClipboardItem({
        "image/png": renderCardBlob(targetPreset, "png").then((r) => {
          if (!r) throw new Error("Render failed");
          return r.blob;
        }),
      });
      await navigator.clipboard.write([item]);
      return true;
    } catch {
      return false;
    }
  };

  const handleShare = async (
    platform: "x" | "linkedin" | "instagram" | "whatsapp" | "telegram" | "native"
  ) => {
    trackShareClick(platform);

    if (platform === "x" || platform === "linkedin") {
      // Copy PNG to clipboard FIRST while this document is focused, then open share composer.
      const copiedImg = await copyCardImageToClipboard(
        platform === "x" ? "x-post" : "linkedin"
      );
      const url = PUBLIC_SITE_URL;
      const encodedUrl = encodeURIComponent(url);
      const formattedBody = buildPostBody();
      const hashtagsParam = postToggles.hashtags ? "&hashtags=BornRare,BirthdayRarity" : "";

      const target =
        platform === "x"
          ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(formattedBody + "\n")}&url=${encodedUrl}${hashtagsParam}`
          : `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

      window.open(target, "_blank", "noopener,noreferrer");

      setStatusMsg(
        copiedImg
          ? `${platform === "x" ? "X" : "LinkedIn"} opened! Card PNG copied to clipboard (press Ctrl+V in X/LinkedIn to attach the image).`
          : `${platform === "x" ? "X" : "LinkedIn"} opened with https://www.bornrare.cv/.`
      );
      return;
    }

    const url = PUBLIC_SITE_URL;
    const captionWithUrl = buildCaption(url);

    if (platform === "instagram") {
      const rendered = await renderCardBlob("instagram-portrait", "png");
      if (rendered && typeof navigator !== "undefined" && navigator.canShare) {
        const file = new File([rendered.blob], rendered.filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: "My BornRare Birthday Card",
              text: captionWithUrl,
              url,
            });
            return;
          } catch {
            // Fall through to desktop download + copy caption with URL
          }
        }
      }
      await handleDownload("instagram-portrait", "png");
      await navigator.clipboard.writeText(captionWithUrl).catch(() => {});
      setInstagramGuideOpen(true);
      setStatusMsg("Instagram card PNG downloaded & caption with link copied!");
      return;
    }

    if (platform === "native" && typeof navigator !== "undefined" && navigator.share) {
      const rendered = await renderCardBlob("universal", "png");
      const file = rendered
        ? new File([rendered.blob], rendered.filename, { type: "image/png" })
        : null;
      try {
        if (file && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "My BornRare Birthday Identity",
            text: captionWithUrl,
            url,
          });
        } else {
          await navigator.share({
            title: "My BornRare Birthday Identity",
            text: captionWithUrl,
            url,
          });
        }
        return;
      } catch {
        // fallback below
      }
    }

    const encodedUrl = encodeURIComponent(url);
    const telegramText = buildPostBody();

    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(captionWithUrl)}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(telegramText)}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], "_blank", "noopener,noreferrer");
    }
  };

  const handleRevoke = async () => {
    if (!shareToken || !shareDeletionToken) return;
    const resp = await fetch(`/api/cards/${shareToken}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deletionToken: shareDeletionToken }),
    });
    if (resp.ok) {
      setShareUrl(null);
      setShareToken(null);
      setShareDeletionToken(null);
      onShareUrlChange?.(null);
      setStatusMsg("Public share link revoked.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Post Style & Word Toggles */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Customize Post Format
          </span>
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-1">
            {(
              [
                { id: "viral", label: "🔥 Viral" },
                { id: "aesthetic", label: "🌌 Aesthetic" },
                { id: "minimal", label: "⚡ Minimal" },
              ] as const
            ).map((styleItem) => (
              <button
                key={styleItem.id}
                type="button"
                onClick={() => setPostStyle(styleItem.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                  postStyle === styleItem.id
                    ? "bg-[#8B5CF6] text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {styleItem.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: "score", label: "🏆 Score" },
              { key: "rank", label: "📊 Rank" },
              { key: "weekday", label: "🗓️ Weekday" },
              { key: "aura", label: "🔮 Aura" },
              { key: "generation", label: "🧬 Gen" },
              { key: "emojis", label: "✨ Emojis" },
              { key: "hashtags", label: "🏷️ Tags" },
            ] as const
          ).map((chip) => {
            const active = postToggles[chip.key];
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => togglePostOption(chip.key)}
                aria-pressed={active}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                  active
                    ? "border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 p-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-medium text-[var(--text-secondary)]">Live Post Preview</span>
            <span
              className={`font-mono ${
                estimatedXChars <= 280 ? "text-[#22C55E]" : "text-[#FBBF24]"
              }`}
            >
              {estimatedXChars}/280 chars
            </span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[var(--text-primary)]">
            {fullPostPreview}
          </pre>
        </div>
      </div>

      {/* Primary Social Buttons: crisp single-line labels that never overflow vertically */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => handleShare("x")}
          className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#0F1419] px-3 text-xs font-semibold leading-none text-white transition-all hover:border-white/35 hover:brightness-110 sm:text-sm"
        >
          <span className="font-mono text-sm font-bold leading-none">𝕏</span>
          <span>Post on X</span>
        </button>

        <button
          type="button"
          onClick={() => handleShare("linkedin")}
          className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#0A66C2]/60 bg-[#0A66C2] px-3 text-xs font-semibold leading-none text-white transition-all hover:brightness-110 sm:text-sm"
        >
          <Linkedin className="h-4 w-4 shrink-0" />
          <span>LinkedIn</span>
        </button>

        <button
          type="button"
          onClick={() => handleShare("instagram")}
          className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-3 text-xs font-semibold leading-none text-white shadow-lg shadow-pink-500/20 transition-all hover:brightness-110 sm:text-sm"
        >
          <Instagram className="h-4 w-4 shrink-0" />
          <span>Instagram</span>
        </button>
      </div>

      {/* Secondary Share & Export Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => handleDownload()} disabled={exporting}>
          <Download className="h-3.5 w-3.5" />
          <span>{exporting ? "Exporting..." : `Download ${format.toUpperCase()}`}</span>
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            const ok = await copyCardImageToClipboard(preset);
            setStatusMsg(
              ok
                ? "Card PNG copied to clipboard! Paste with Ctrl+V on X, LinkedIn, or WhatsApp."
                : "Clipboard image copy is not supported in this browser; use Download instead."
            );
          }}
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Copy Card Pic</span>
        </Button>
        <Button size="sm" variant="secondary" onClick={ensureShareUrl} disabled={publishing}>
          <Link2 className="h-3.5 w-3.5" />
          <span>{shareUrl ? "Link Active" : publishing ? "Creating..." : "Public Link"}</span>
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("whatsapp")}>
          WhatsApp
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("telegram")}>
          Telegram
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("native")}>
          <Share2 className="h-3.5 w-3.5" />
          <span>More</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            navigator.clipboard.writeText(buildCaption(PUBLIC_SITE_URL));
            setCopiedCaption(true);
            setTimeout(() => setCopiedCaption(false), 2000);
          }}
        >
          {copiedCaption ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedCaption ? "Caption Copied" : "Copy Caption"}</span>
        </Button>
      </div>

      {shareUrl && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 p-3 text-xs">
          <a href={shareUrl} target="_blank" rel="noreferrer" className="max-w-full truncate font-mono text-[#22D3EE] underline">
            {shareUrl}
          </a>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 2000);
              }}
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? "Copied" : "Copy Link"}</span>
            </Button>
            <Button size="sm" variant="danger" onClick={handleRevoke}>
              <Trash2 className="h-3.5 w-3.5" />
              <span>Revoke</span>
            </Button>
          </div>
        </div>
      )}

      {instagramGuideOpen && (
        <div className="rounded-xl border border-[#EC4899]/40 bg-[#EC4899]/10 p-3.5 text-xs leading-relaxed">
          <strong>Ready for Instagram:</strong> Your 1080×1350 card image was downloaded and your
          caption (including your BornRare link) was copied. Open Instagram → tap <strong>+</strong>{" "}
          → select the downloaded BornRare card → paste the caption (or add a Link sticker on
          Stories).
        </div>
      )}

      {statusMsg && (
        <p className="text-xs text-[#22D3EE]" role="status">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
