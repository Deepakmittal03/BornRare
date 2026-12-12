import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BornRare — Discover How Rare You Are",
    short_name: "BornRare",
    description:
      "Personalized birthday rarity analytics, interactive heatmaps, and shareable digital identity cards.",
    start_url: "/",
    display: "standalone",
    background_color: "#080811",
    theme_color: "#8B5CF6",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
