import React, { Suspense } from "react";
import type { Metadata } from "next";
import { DiscoverForm } from "@/components/forms/DiscoverForm";
import { Skeleton } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Discover Your Birthday Rarity",
  description:
    "Enter your name, date of birth, and country to calculate your birthday rarity score and digital identity card.",
};

export default function DiscoverPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<Skeleton className="mx-auto h-[620px] max-w-2xl" />}>
        <DiscoverForm />
      </Suspense>
    </div>
  );
}
