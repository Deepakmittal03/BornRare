import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.bornrare.cv").replace(
    /^https:\/\/bornrare\.cv\/?$/,
    "https://www.bornrare.cv"
  );
  return {
    rules: [
      // Allow social media link-preview bots to fetch homepage covers and public /share/[token] PNGs
      {
        userAgent: [
          "Twitterbot",
          "facebookexternalhit",
          "LinkedInBot",
          "WhatsApp",
          "TelegramBot",
          "Discordbot",
        ],
        allow: ["/", "/opengraph-image", "/twitter-image", "/share/", "/api/cards/"],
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
