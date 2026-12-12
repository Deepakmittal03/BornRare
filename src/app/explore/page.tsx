import type { Metadata } from "next";
import { BirthdayExplorer } from "@/components/explore/BirthdayExplorer";

export const metadata: Metadata = {
  title: "Birthday Explorer — 366-Day Heatmap & Analytics",
  description:
    "Explore interactive 366-day birthday heatmaps, monthly birth distributions, and weekday patterns from verified natality datasets.",
};

export default function ExplorePage() {
  return <BirthdayExplorer />;
}
