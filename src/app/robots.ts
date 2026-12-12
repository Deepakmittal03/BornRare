import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bornrare.cv";
  return {
    rules: [
      // Allow social media link-preview bots to fetch public /share/[token] cards & PNG images
      {
        userAgent: [
          "Twitterbot",
          "facebookexternalhit",
          "LinkedInBot",
          "WhatsApp",
          "TelegramBot",
          "Discordbot",
        ],
        allow: ["/share/", "/api/cards/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/results", "/customize", "/share/", "/admin", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
