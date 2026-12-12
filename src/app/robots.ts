import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bornrare.cv";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/results", "/customize", "/share/", "/admin", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
