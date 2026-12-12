import Link from "next/link";
import { Button, GlassCard } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <GlassCard className="space-y-4 p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">404</p>
        <h1 className="font-display text-3xl font-bold">Orbit Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The page or share link you requested does not exist, has expired, or was revoked.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
          <Link href="/discover">
            <Button variant="secondary">Discover My Rarity</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
