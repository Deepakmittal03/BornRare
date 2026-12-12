import type { Metadata } from "next";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AmbientBackdrop, PageTransition } from "@/components/ui/MotionPrimitives";

const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.bornrare.cv";
const appUrl = rawAppUrl.replace(/^https:\/\/bornrare\.cv\/?$/, "https://www.bornrare.cv");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "BornRare — Discover How Rare You Are",
    template: "%s | BornRare",
  },
  description:
    "Discover where your birthday ranks among billions of people, unlock your personalized birthday identity card, and explore real birth rarity statistics.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "BornRare — Discover How Rare You Are",
    description:
      "Billions of people. One birthday identity. Transparent birthday rarity analytics and shareable digital identity cards.",
    type: "website",
    siteName: "BornRare",
    url: `${appUrl}/`,
  },
  twitter: {
    card: "summary_large_image",
    title: "BornRare — Discover How Rare You Are",
    description: "Explore real birthday rarity data and unlock your digital birthday identity.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--bg-primary)] font-sans text-[var(--text-primary)] antialiased cosmic-grid-bg">
        <ThemeProvider>
          <AmbientBackdrop />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
