import type { Metadata } from "next";
import { CardStudio } from "@/components/cards/CardStudio";

export const metadata: Metadata = {
  title: "Customize & Share Birthday Identity Card",
  robots: { index: false, follow: false },
};

export default function CustomizePage() {
  return <CardStudio />;
}
