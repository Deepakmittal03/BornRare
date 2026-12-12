import type { Metadata } from "next";
import { BattleExperience } from "@/components/battle/BattleExperience";

export const metadata: Metadata = {
  title: "Birthday Battle — Compare Rarity Scores",
  description:
    "Compare two birthdays head-to-head using verified birth rarity statistics, weekdays, countdowns, and aura compatibility.",
};

export default function BattlePage() {
  return <BattleExperience />;
}
