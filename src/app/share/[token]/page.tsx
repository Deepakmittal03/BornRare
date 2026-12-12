import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getShareCardByToken } from "@/lib/storage/data-store";
import { IdentityCard } from "@/components/cards/IdentityCard";
import { Button, GlassCard } from "@/components/ui/primitives";

async function resolvePublicOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.includes("localhost") ? "http" : "https");
  if (host) return `${proto}://${host}`;
  return process.env.NEXT_PUBLIC_APP_URL || "https://bornrare.cv";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const card = await getShareCardByToken(token);
  if (!card) {
    return {
      title: "Card Not Available",
      robots: { index: false, follow: false },
    };
  }
  const p = card.approvedPublicPayload;
  const name = p.showName ? p.displayName : "Cosmic Voyager";
  const scoreText = p.rarityScore !== null ? `Rarity Score: ${p.rarityScore}/100` : "Birthday Identity";
  const origin = await resolvePublicOrigin();
  const ogImageUrl = `${origin}/api/cards/${token}/image`;
  const canonicalUrl = `${origin}/share/${token}`;

  return {
    title: `${name}'s BornRare Identity Card`,
    description: `${scoreText} — Discover how rare your birthday is at bornrare.cv.`,
    robots: { index: false, follow: false },
    openGraph: {
      title: `${name}'s BornRare Identity Card`,
      description: `${scoreText}. Think your birthday is rarer? Find out at bornrare.cv.`,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${name}'s BornRare Birthday Identity Card`,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name}'s BornRare Identity Card`,
      description: `${scoreText}. Discover your birthday rarity at bornrare.cv.`,
      images: [ogImageUrl],
    },
  };
}

export default async function PublicSharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const card = await getShareCardByToken(token);

  if (!card) {
    notFound();
  }

  const origin = await resolvePublicOrigin();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
          Shared BornRare Identity
        </p>
        <h1 className="font-display text-3xl font-bold">
          Think your birthday is rarer than mine?
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Find out at bornrare.cv using verified daily birth statistics.
        </p>
      </div>

      <IdentityCard
        payload={card.approvedPublicPayload}
        qrTargetUrl={`${origin}/share/${token}`}
      />

      <GlassCard className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-xs text-[var(--text-secondary)]">
          <p>Only user-approved details are displayed on this link.</p>
          <p>Expires: {new Date(card.expiresAt).toLocaleDateString("en-US")}</p>
        </div>
        <div className="flex gap-3">
          <Link href={`/discover?ref=share-${token.slice(0, 6)}`}>
            <Button>Discover My Rarity</Button>
          </Link>
          <Link href="/battle">
            <Button variant="secondary">Start Birthday Battle</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
