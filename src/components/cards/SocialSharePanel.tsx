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

  const generatedCaption =
    analysis.primaryRarity.rarityScore !== null
      ? `I just discovered how rare my birthday is! ✨\n\nMy birthday rarity score: ${analysis.primaryRarity.rarityScore}/100 (${analysis.primaryRarity.rarityBadge}).\n\nDiscover your birthday identity at https://bornrare.cv\n\n#BornRare #BirthdayRarity #DiscoverYourRarity`
      : `I just unlocked my birthday identity card on BornRare! ✨\n\nDiscover yours at https://bornrare.cv\n\n#BornRare #BirthdayIdentity`;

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
      setStatusMsg("Opened server-side rendered card fallback.");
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

  const handleShare = async (
    platform: "x" | "linkedin" | "instagram" | "whatsapp" | "telegram" | "native"
  ) => {
    trackShareClick(platform);

    if (platform === "instagram") {
      // Render Instagram Portrait (1080x1350) PNG ready for Stories/Feed
      const rendered = await renderCardBlob("instagram-portrait", "png");
      if (rendered && typeof navigator !== "undefined" && navigator.canShare) {
        const file = new File([rendered.blob], rendered.filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], text: generatedCaption });
            return;
          } catch {
            // Fall through to desktop download + copy caption
          }
        }
      }
      await handleDownload("instagram-portrait", "png");
      await navigator.clipboard.writeText(generatedCaption).catch(() => {});
      setInstagramGuideOpen(true);
      setStatusMsg("Instagram card (1080×1350 PNG) downloaded and caption copied!");
      return;
    }

    const url = (await ensureShareUrl()) ?? "https://bornrare.cv";

    if (platform === "native" && typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "My BornRare Birthday Identity",
          text: generatedCaption,
          url,
        });
        return;
      } catch {
        // fallback below
      }
    }

    if (platform === "linkedin") {
      await navigator.clipboard.writeText(generatedCaption).catch(() => {});
      setStatusMsg("LinkedIn share dialog opened & caption copied so you can paste it into your post.");
    }

    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(generatedCaption);
    const urls: Record<string, string> = {
      x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${generatedCaption}\n${url}`)}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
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
      {/* Primary Social Buttons: X (Twitter), LinkedIn, Instagram */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => handleShare("x")}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F1419] px-4 text-sm font-semibold text-white transition-all hover:border-white/35 hover:brightness-110"
        >
          <span className="font-mono text-base font-bold leading-none">𝕏</span>
          <span>Share on X / Twitter</span>
        </button>

        <button
          type="button"
          onClick={() => handleShare("linkedin")}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#0A66C2]/60 bg-[#0A66C2] px-4 text-sm font-semibold text-white transition-all hover:brightness-110"
        >
          <Linkedin className="h-4 w-4" />
          <span>Share on LinkedIn</span>
        </button>

        <button
          type="button"
          onClick={() => handleShare("instagram")}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-4 text-sm font-semibold text-white shadow-lg shadow-pink-500/20 transition-all hover:brightness-110"
        >
          <Instagram className="h-4 w-4" />
          <span>Share on Instagram</span>
        </button>
      </div>

      {/* Secondary Share & Export Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => handleDownload()} disabled={exporting}>
          <Download className="h-3.5 w-3.5" />
          {exporting ? "Exporting..." : `Download ${format.toUpperCase()}`}
        </Button>
        <Button size="sm" variant="secondary" onClick={ensureShareUrl} disabled={publishing}>
          <Link2 className="h-3.5 w-3.5" />
          {shareUrl ? "Link Active" : publishing ? "Creating..." : "Public Link"}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("whatsapp")}>
          WhatsApp
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("telegram")}>
          Telegram
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleShare("native")}>
          <Share2 className="h-3.5 w-3.5" />
          More
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            navigator.clipboard.writeText(generatedCaption);
            setCopiedCaption(true);
            setTimeout(() => setCopiedCaption(false), 2000);
          }}
        >
          {copiedCaption ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedCaption ? "Caption Copied" : "Copy Caption"}
        </Button>
      </div>

      {shareUrl && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 p-3 text-xs">
          <a href={shareUrl} target="_blank" rel="noreferrer" className="truncate font-mono text-[#22D3EE] underline">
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
              {copiedLink ? "Copied" : "Copy Link"}
            </Button>
            <Button size="sm" variant="danger" onClick={handleRevoke}>
              <Trash2 className="h-3.5 w-3.5" />
              Revoke
            </Button>
          </div>
        </div>
      )}

      {instagramGuideOpen && (
        <div className="rounded-xl border border-[#EC4899]/40 bg-[#EC4899]/10 p-3.5 text-xs leading-relaxed">
          <strong>Ready for Instagram:</strong> Your 1080×1350 Instagram card image was downloaded
          and your caption is copied to your clipboard. Open Instagram → tap <strong>+</strong> →
          select the downloaded BornRare card from your gallery → paste the caption.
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
