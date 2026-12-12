import type { Metadata } from "next";
import { ResultsDashboard } from "@/components/results/ResultsDashboard";

export const metadata: Metadata = {
  title: "Your Birthday Identity Report",
  robots: { index: false, follow: false },
};

export default function ResultsPage() {
  return <ResultsDashboard />;
}
