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

const count = (html: string, needle: string) =>
  html.split(needle).length - 1;

const escapeHtmlAttribute = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const withMockedExternalArticles = async (
  articles: typeof EXTERNAL_BLOG_ARTICLES,
  run: (Page: typeof BlogPage) => Promise<void> | void
) => {
  vi.doMock("@/lib/blog/external-articles", () => ({
    EXTERNAL_BLOG_ARTICLES: articles,
  }));
  vi.resetModules();
  try {
    const { default: MockedBlogPage } = await import("@/app/(public)/blog/page");
    await run(MockedBlogPage);
  } finally {
    vi.doUnmock("@/lib/blog/external-articles");
    vi.resetModules();
  }
};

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
    expect(html).not.toContain('role="alert"');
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
    expect(html).not.toContain('role="alert"');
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
    for (const article of EXTERNAL_BLOG_ARTICLES) {
      const label = `Read ${article.title} on PlantAI Garden Guide (Blogger, opens in a new tab)`;
      expect(html).toContain(`aria-label="${escapeHtmlAttribute(label)}"`);
    }
  });

  it("renders an honest empty state when neither source has usable content", async () => {
    expect(resolveBlogView([], [])).toEqual({ kind: "empty" });

    await withMockedExternalArticles([], async (MockedBlogPage) => {
      const html = await renderToStaticMarkup(await MockedBlogPage());

      expect(html).toContain("No articles available right now");
      expect(html).toContain('href="/library"');
      expect(html).toContain('role="status"');
      expect(html).not.toContain("plantai-garden-guide.blogspot.com");
      expect(html).not.toContain('role="alert"');
    });
  });

  it("renders only the honest empty state when unavailable and fallback is empty", async () => {
    dbState.mode = "error";

    await withMockedExternalArticles([], async (MockedBlogPage) => {
      const html = await renderToStaticMarkup(await MockedBlogPage());

      expect(html).toContain("Internal articles are temporarily unavailable");
      expect(html).not.toContain("guides below");
      expect(html).toContain("No articles available right now");
      expect(html).not.toContain("plantai-garden-guide.blogspot.com");
    });
  });

  it("normalizes partial rows without rendering an empty reading-time fragment", async () => {
    dbState.mode = "published";
    dbState.rows = [{ slug: "partial-row", title: "Partial Row" }];

    const html = await renderBlog();

    expect(html).toContain('href="/blog/partial-row"');
    expect(html).toContain("Partial Row");
    expect(html).not.toContain("min read");
    expect(html).not.toContain("<img");
  });

  it("encodes hostile slug values in internal hrefs", async () => {
    dbState.mode = "published";
    dbState.rows = [{ slug: " hostile/slug?x#y ", title: "Hostile Slug" }];

    const html = await renderBlog();

    expect(html).toContain('href="/blog/hostile%2Fslug%3Fx%23y"');
    expect(html).toContain("Hostile Slug");
  });

  it("renders deduplicated fallback articles from the resolved view", async () => {
    const duplicate = { ...EXTERNAL_BLOG_ARTICLES[0] };

    await withMockedExternalArticles(
      [EXTERNAL_BLOG_ARTICLES[0], duplicate],
      async (MockedBlogPage) => {
        const html = await renderToStaticMarkup(await MockedBlogPage());

        expect(count(html, duplicate.href)).toBe(1);
        expect(
          count(html, "plantai-garden-guide.blogspot.com/2026/11/")
        ).toBe(1);
      }
    );
  });
});
