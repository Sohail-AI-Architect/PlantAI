import type { Metadata } from "next";
import type { Viewport } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ThemeProvider } from "@/components/layout/theme-provider";

/*
 * Root layout — PlantAI.
 * - Inter via next/font (self-hosted at build).
 * - ThemeProvider handles dark/light mode (localStorage + system preference).
 * - AdSense loader is kept server-rendered for verification.
 */

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PlantAI — Identify and Care for Your Plants",
    template: "%s | PlantAI",
  },
  description:
    "Identify plants from photos with AI-powered plant identification, then learn watering, sunlight, soil and fertilizer basics from a growing plant-care library.",
  keywords: ["plant identification", "plant care", "AI plant app", "houseplant care", "garden plants", "Pl@ntNet"],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  other: {
    "google-adsense-account": "ca-pub-1562565174804877",
  },
  openGraph: {
    type: "website",
    siteName: "PlantAI",
    url: "/",
    title: "PlantAI — Identify and Care for Your Plants",
    description:
      "Identify plants from photos and get practical care guidance for watering, light, soil, and fertilizer.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "PlantAI — identify a plant from a photo and learn how to care for it",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlantAI — Identify and Care for Your Plants",
    description:
      "Identify plants from photos and get practical care guidance for watering, light, soil, and fertilizer.",
    images: ["/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="bg-background text-foreground flex min-h-dvh flex-col">
        {/* Set theme early to prevent flash (reads localStorage/system preference). */}
        <Script id="theme-init" strategy="beforeInteractive">{`
          try {
            var t = localStorage.getItem('theme');
            if (t !== 'light' && t !== 'dark') { t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
            document.documentElement.dataset.theme = t;
          } catch (e) {}
        `}</Script>
        {/*
         * Google AdSense loader (Auto ads + site verification). `beforeInteractive`
         * injects it into the server-rendered <head> so the AdSense crawler sees
         * it in the HTML source.
         */}
        <Script
          id="google-adsense"
          async
          strategy="beforeInteractive"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1562565174804877"
          crossOrigin="anonymous"
        />
        <ThemeProvider>
          <SiteHeader />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <SiteFooter />
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="border-border-muted bg-surface fixed inset-x-0 bottom-0 z-40 h-16 border-t md:hidden"
              />
            }
          >
            <BottomNav />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
