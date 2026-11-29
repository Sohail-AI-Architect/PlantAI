import type { Metadata } from "next";

/*
 * Shared Open Graph fields. Next.js merges metadata shallowly: a page-level
 * `openGraph` object replaces the root object, so every page that defines
 * one must spread these fields to keep the branded image and site name.
 */
export const baseOpenGraph: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  siteName: "PlantAI",
  url: "/",
  title: "PlantAI — Identify and Care for Your Plants",
  description:
    "Identify plants from photos with AI-powered plant identification, then learn watering, sunlight, soil and fertilizer basics from a growing, human-written plant library.",
  images: [
    {
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "PlantAI — identify a plant from a photo and learn how to care for it",
    },
  ],
};

export const articleOpenGraph: NonNullable<Metadata["openGraph"]> = {
  ...baseOpenGraph,
  type: "article",
};
