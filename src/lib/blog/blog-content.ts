import type { ExternalArticle } from "@/lib/blog/external-articles";

/*
 * Pure blog-list view resolution for the /blog P0 fallback.
 *
 * Supabase remains the primary internal source. Curated Blogger articles are
 * used only when there are no usable published internal rows. This module has
 * no database, cookie or network dependency so the decision can be tested
 * deterministically with Vitest.
 */
export interface BlogRow {
  slug: string;
  title: string;
  excerpt: string | null;
  reading_minutes: number | null;
  cover_image_url: string | null;
}

export type BlogView =
  | { kind: "internal"; posts: BlogRow[] }
  | { kind: "fallback"; articles: readonly ExternalArticle[] }
  | { kind: "empty" };

export function isUsableBlogRow(value: unknown): value is BlogRow {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Partial<BlogRow>;
  return (
    typeof row.slug === "string" &&
    row.slug.trim().length > 0 &&
    typeof row.title === "string" &&
    row.title.trim().length > 0
  );
}

export function resolveBlogView(
  rows: readonly unknown[] | null | undefined,
  fallbackArticles: readonly ExternalArticle[]
): BlogView {
  const seenSlugs = new Set<string>();
  const posts = (rows ?? []).filter(isUsableBlogRow).filter((post) => {
    if (seenSlugs.has(post.slug)) return false;
    seenSlugs.add(post.slug);
    return true;
  });

  if (posts.length > 0) return { kind: "internal", posts };

  const seenHrefs = new Set<string>();
  const articles = fallbackArticles.filter((article) => {
    if (seenHrefs.has(article.href)) return false;
    seenHrefs.add(article.href);
    return true;
  });

  if (articles.length > 0) return { kind: "fallback", articles };
  return { kind: "empty" };
}
