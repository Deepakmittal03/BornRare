"use client";

import React from "react";
import Link from "next/link";
import { Button, GlassCard } from "@/components/ui/primitives";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <GlassCard className="space-y-4 p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#EF4444]">Error</p>
        <h1 className="font-display text-2xl font-bold">Something went off-orbit</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          An unexpected error occurred while rendering this view.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button onClick={() => reset()}>Try Again</Button>
          <Link href="/">
            <Button variant="secondary">Go Home</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
