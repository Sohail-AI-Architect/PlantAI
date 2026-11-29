import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const dbState = vi.hoisted(() => ({
  mode: "empty" as "empty" | "published" | "thrown" | "error",
  rows: [] as unknown[],
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            limit: async () => {
              if (dbState.mode === "thrown") {
                throw new Error("simulated Supabase failure");
              }
              if (dbState.mode === "error") {
                return {
                  data: null,
                  error: { message: "simulated Supabase error" },
                };
              }
              return { data: dbState.rows, error: null };
            },
          }),
        }),
      }),
    }),
  }),
}));

import BlogPage from "@/app/(public)/blog/page";
import { EXTERNAL_BLOG_ARTICLES } from "@/lib/blog/external-articles";
import { resolveBlogView } from "@/lib/blog/blog-content";

const pageSource = () =>
  readFileSync(
    path.resolve(process.cwd(), "src/app/(public)/blog/page.tsx"),
    "utf8"
  );

const count = (html: string, needle: string) =>
  html.split(needle).length - 1;

const renderBlog = async () => renderToStaticMarkup(await BlogPage());

const publishedRow = {
  slug: "browser-primary-post",
  title: "Browser Primary Fixture",
  excerpt: "Local fixture for the Supabase-primary branch.",
  reading_minutes: 4,
  cover_image_url: "/fixture-cover.jpg",
};

beforeEach(() => {
  dbState.mode = "empty";
  dbState.rows = [];
});

describe("/blog P0 Supabase-primary and curated fallback", () => {
  it("renders valid published Supabase articles as internal cards", async () => {
    dbState.mode = "published";
    dbState.rows = [publishedRow];

    const html = await renderBlog();

    expect(html).toContain('href="/blog/browser-primary-post"');
    expect(html).toContain("Browser Primary Fixture");
    expect(html).toContain("Local fixture for the Supabase-primary branch.");
    expect(html).toContain("4 min read");
    expect(html).toContain('alt="Cover image for Browser Primary Fixture"');
    for (const article of EXTERNAL_BLOG_ARTICLES) {
      expect(html).not.toContain(article.href);
    }
  });

  it("uses the curated fallback when Supabase has no published rows", async () => {
    const html = await renderBlog();

    for (const article of EXTERNAL_BLOG_ARTICLES) {
      expect(count(html, article.href)).toBe(1);
    }
    expect(count(html, "plantai-garden-guide.blogspot.com/2026/11/")).toBe(5);
    expect(html).toContain("hosted on our companion Blogger site");
    expect(html).not.toContain("No articles published yet");
  });

  it("uses the curated fallback when the Supabase query throws", async () => {
    dbState.mode = "thrown";

    const html = await renderBlog();

    expect(html).toContain('role="alert"');
    expect(html).toContain("Internal articles are temporarily unavailable");
    expect(count(html, "plantai-garden-guide.blogspot.com/2026/11/")).toBe(5);
    expect(html).not.toContain("simulated Supabase failure");
  });

  it("uses the curated fallback when Supabase returns an error result", async () => {
    dbState.mode = "error";

    const html = await renderBlog();

    expect(html).toContain('role="alert"');
    expect(count(html, "plantai-garden-guide.blogspot.com/2026/11/")).toBe(5);
    expect(html).not.toContain("simulated Supabase error");
  });

  it("ignores unusable rows and does not render duplicate internal cards", async () => {
    dbState.mode = "published";
    dbState.rows = [
      publishedRow,
      publishedRow,
      { slug: "", title: "Missing slug" },
      { title: "Missing slug value" },
      null,
    ];

    const html = await renderBlog();

    expect(count(html, 'href="/blog/browser-primary-post"')).toBe(1);
    expect(
      count(html, '<h2 class="font-semibold group-hover:underline">')
    ).toBe(1);
    expect(html).not.toContain("Missing slug");
  });

  it("preserves the five exact permalinks with external-link handling", async () => {
    const html = await renderBlog();

    expect(EXTERNAL_BLOG_ARTICLES.map((article) => article.href)).toEqual([
      "https://plantai-garden-guide.blogspot.com/2026/11/how-to-care-for-indoor-plants.html",
      "https://plantai-garden-guide.blogspot.com/2026/11/best-low-light-indoor-plants-for.html",
      "https://plantai-garden-guide.blogspot.com/2026/11/how-to-fix-yellow-leaves-on-indoor.html",
      "https://plantai-garden-guide.blogspot.com/2026/11/how-often-should-you-water-indoor.html",
      "https://plantai-garden-guide.blogspot.com/2026/11/how-to-prevent-root-rot-in-indoor.html",
    ]);
    expect(count(html, 'target="_blank"')).toBe(5);
    expect(count(html, 'rel="noopener noreferrer"')).toBe(5);
    expect(html).toContain(
      'aria-label="Read Best Low-Light Indoor Plants for Beginners: Easy Care Guide on PlantAI Garden Guide (Blogger, opens in a new tab)"'
    );
  });

  it("keeps an honest empty state when neither source has usable content", () => {
    expect(resolveBlogView([], [])).toEqual({ kind: "empty" });
    expect(pageSource()).toContain("No articles available right now");
    expect(pageSource()).toContain('role="status"');
  });
});
