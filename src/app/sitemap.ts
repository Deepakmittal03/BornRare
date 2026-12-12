import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const publicRoutes = [
    "",
    "/discover",
    "/battle",
    "/explore",
    "/leaderboard",
    "/history",
    "/methodology",
    "/data-sources",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    "/feedback",
    "/learn/leap-day-rarity",
    "/learn/rarest-birthday",
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
