import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EXTERNAL_BLOG_ARTICLES } from "@/lib/blog/external-articles";
import { resolveBlogView } from "@/lib/blog/blog-content";
import { baseOpenGraph } from "@/lib/seo/open-graph";

export const metadata: Metadata = {
  title: "Plant care blog",
  description:
    "Practical indoor plant care guides on watering, light and troubleshooting, published on PlantAI Garden Guide.",
  alternates: { canonical: "/blog" },
  openGraph: {
    ...baseOpenGraph,
    title: "Plant care blog",
    description:
      "Practical indoor plant care guides on watering, light and troubleshooting, published on PlantAI Garden Guide.",
    url: "/blog",
  },
};

/*
 * BLOCKING route (`instant = false`): the listing reads cookies via the
 * session client, so it renders on demand — same documented decision as
 * /blog/[slug] and /plant/[slug]. The database read must complete before
 * the response so a DB failure renders the honest availability notice plus
 * the curated fallback, never a stale shell.
 */
export const instant = false;

/*
 * /blog — real DB-backed listing with a curated fallback.
 *
 * Lists PUBLISHED blog_posts (RLS: public read of `status='published'`
 * rows only). Uses the session client (cookie read → request-time render,
 * Cache Components), so the build never queries the database. When there
 * are no published internal posts, links to the five already-published
 * PlantAI Garden Guide articles instead of showing an empty page. Those
 * links are curated references only — no database rows or copied content.
 */

interface BlogLoadResult {
  rows: unknown[];
  unavailable: boolean;
}

/*
 * Expected read failures are returned as values (see Next.js Error Handling:
 * Server Components may conditionally render an error message). A thrown
 * exception is contained here so the curated fallback can still render; raw
 * error details are never shown to visitors.
 */
async function loadPublishedBlogPosts(): Promise<BlogLoadResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("slug, title, excerpt, reading_minutes, cover_image_url")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(50);

    if (error) return { rows: [], unavailable: true };
    return { rows: Array.isArray(data) ? data : [], unavailable: false };
  } catch {
    return { rows: [], unavailable: true };
  }
}

export default async function BlogPage() {
  const { rows, unavailable } = await loadPublishedBlogPosts();
  const view = resolveBlogView(rows, EXTERNAL_BLOG_ARTICLES);
  const posts = view.kind === "internal" ? view.posts : [];
  const fallbackArticles = view.kind === "fallback" ? view.articles : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Plant care blog</h1>
      <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
        Practical guides to watering, light, troubleshooting and preventive
        care for indoor plants.
      </p>

      {unavailable && (
        <p
          role="alert"
          className="border-border-muted bg-surface-muted mt-8 rounded-lg border px-4 py-3 text-sm"
        >
          Internal articles are temporarily unavailable.
          {fallbackArticles.length > 0 &&
            " The guides below are hosted on PlantAI Garden Guide (Blogger)."}
        </p>
      )}

      {posts.length === 0 ? (
        fallbackArticles.length > 0 ? (
          <>
            <p className="text-foreground-muted mt-8 text-sm">
              These guides are hosted on our companion Blogger site, PlantAI
              Garden Guide. Each title opens the original article.
            </p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {fallbackArticles.map((article) => (
                <li
                  key={article.href}
                  className="border-border-muted bg-surface flex flex-col rounded-xl border p-5"
                >
                  <p className="text-emerald-700 text-[11px] font-semibold tracking-wide uppercase dark:text-emerald-400">
                    PlantAI Garden Guide
                  </p>
                  <h2 className="mt-2 font-semibold leading-snug">
                    <a
                      href={article.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Read ${article.title} on PlantAI Garden Guide (Blogger, opens in a new tab)`}
                      className="hover:underline"
                    >
                      {article.title} <span aria-hidden="true">↗</span>
                    </a>
                  </h2>
                  <p className="text-foreground-muted mt-2 flex-1 text-sm leading-relaxed">
                    {article.description}
                  </p>
                  <span className="text-foreground-muted mt-4 text-xs">
                    Read on PlantAI Garden Guide
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div
            role="status"
            className="border-border-muted bg-surface-muted mt-8 rounded-lg border px-4 py-10 text-center"
          >
            <p className="text-sm font-medium">No articles available right now</p>
            <p className="text-foreground-muted mt-2 text-sm">
              Please check back later or browse the{" "}
              <Link href="/library" className="underline hover:text-foreground">
                plant library
              </Link>{" "}
              for care basics.
            </p>
          </div>
        )
      ) : (
        <ul className="mt-8 space-y-4">
          {posts.map((post) => (
            <li
              key={post.slug}
              className="border-border-muted bg-surface overflow-hidden rounded-xl border"
            >
              <Link
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="group block"
              >
                {/* Cover thumbnail ONLY when the post actually has one in the
                    DB — never fabricated imagery (task §1). Supabase storage
                    hosts are the only allowed remote source. */}
                {post.cover_image_url && (
                  <div className="border-border-muted relative aspect-[16/9] overflow-hidden border-b">
                    <Image
                      src={post.cover_image_url}
                      alt={`Cover image for ${post.title}`}
                      fill
                      sizes="(min-width: 768px) 768px, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="font-semibold group-hover:underline">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
                      {post.excerpt}
                    </p>
                  )}
                  {post.reading_minutes !== null && (
                    <p className="text-foreground-muted mt-2 text-xs">
                      {post.reading_minutes} min read
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
