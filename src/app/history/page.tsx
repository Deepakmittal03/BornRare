import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HistoryView } from "@/components/history/HistoryView";
import { Skeleton } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "On This Day — Historical Birthday Events",
  description:
    "Explore verified historical events and famous births on any calendar day via Wikimedia.",
};

export default function HistoryPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-10 h-96 max-w-5xl" />}>
      <HistoryView />
    </Suspense>
  );
}
