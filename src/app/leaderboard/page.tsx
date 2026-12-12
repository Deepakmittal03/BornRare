import type { Metadata } from "next";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export const metadata: Metadata = {
  title: "Birthday Rarity Leaderboard",
  description:
    "View the top rarest and most common birthdays in verified datasets plus opt-in community participants.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
