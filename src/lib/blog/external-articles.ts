/*
 * Published PlantAI Garden Guide articles.
 *
 * These are curated links to existing Blogger posts — not internal
 * `blog_posts` rows and not duplicated article content. They are shown on
 * /blog only while there are no published internal posts.
 */
export interface ExternalArticle {
  title: string;
  description: string;
  href: string;
}

export const EXTERNAL_BLOG_ARTICLES: readonly ExternalArticle[] = [
  {
    title: "How to Care for Indoor Plants: A Complete Beginner's Guide",
    description:
      "Light, watering, soil and feeding fundamentals for a healthier indoor collection.",
    href: "https://plantai-garden-guide.blogspot.com/2026/11/how-to-care-for-indoor-plants.html",
  },
  {
    title: "Best Low-Light Indoor Plants for Beginners: Easy Care Guide",
    description:
      "Forgiving species that tolerate lower light, with practical care pointers for each.",
    href: "https://plantai-garden-guide.blogspot.com/2026/11/best-low-light-indoor-plants-for.html",
  },
  {
    title: "How to Fix Yellow Leaves on Indoor Plants: Causes & Solutions",
    description:
      "Common causes of yellowing leaves and how to match each one with a practical fix.",
    href: "https://plantai-garden-guide.blogspot.com/2026/11/how-to-fix-yellow-leaves-on-indoor.html",
  },
  {
    title: "How Often Should You Water Indoor Plants? A Complete Guide",
    description:
      "A simple way to judge soil moisture, season and each plant's real watering needs.",
    href: "https://plantai-garden-guide.blogspot.com/2026/11/how-often-should-you-water-indoor.html",
  },
  {
    title: "How to Prevent Root Rot in Indoor Plants: Signs, Causes & Fix",
    description:
      "Warning signs, usual causes and practical steps to protect an affected plant.",
    href: "https://plantai-garden-guide.blogspot.com/2026/11/how-to-prevent-root-rot-in-indoor.html",
  },
] as const;
