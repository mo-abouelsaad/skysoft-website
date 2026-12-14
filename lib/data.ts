import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { query, queryOne } from "./db";
import { ALL_FIELDS } from "./content-defaults";
import type { Locale } from "./i18n";

export type CaseStudy = {
  id: number;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  image_url: string;
  link: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
};

export type BlogPost = {
  id: number;
  locale: Locale;
  slug: string;
  title: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  author: string;
  published_at: string;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  updated_at: string;
};

/**
 * Caching: database results are cached across requests and refreshed instantly
 * when an admin saves something (see revalidateSite() in lib/revalidate.ts).
 * Blog lists also refresh hourly so scheduled (future-dated) posts appear on time.
 */
export const TAGS = { content: "content", cases: "case-studies", posts: "posts" } as const;
const HOUR = 3600;

const loadSettings = unstable_cache(
  async () => query<{ key: string; value_en: string; value_ar: string }>("SELECT key, value_en, value_ar FROM site_settings"),
  ["site-settings"],
  { tags: [TAGS.content] }
);

/** All website content for one language, merged over the defaults. */
export const getContent = cache(async (locale: Locale) => {
  const map: Record<string, string> = {};
  for (const f of ALL_FIELDS) map[f.key] = locale === "ar" ? f.ar : f.en;
  try {
    for (const r of await loadSettings()) {
      const v = locale === "ar" ? r.value_ar : r.value_en;
      if (v && v.trim()) map[r.key] = v;
    }
  } catch (e) {
    console.error("Could not load site settings, using defaults", e);
  }
  return map;
});

export const getPublishedCaseStudies = unstable_cache(
  async (limit?: number) =>
    query<CaseStudy>(
      `SELECT * FROM case_studies WHERE is_published = true ORDER BY sort_order ASC, created_at DESC ${limit ? "LIMIT " + Number(limit) : ""}`
    ),
  ["case-studies-published"],
  { tags: [TAGS.cases] }
);

const LIST_COLS = "id, locale, slug, title, excerpt, cover_image_url, cover_image_alt, author, published_at, status, updated_at";
const LIVE = "status = 'published' AND published_at <= CURRENT_DATE";

export const getPublishedPosts = unstable_cache(
  async (locale: Locale, limit?: number) =>
    query<BlogPost>(
      `SELECT ${LIST_COLS} FROM blog_posts WHERE locale = $1 AND ${LIVE} ORDER BY published_at DESC, id DESC ${limit ? "LIMIT " + Number(limit) : ""}`,
      [locale]
    ),
  ["posts-published"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

const loadPost = unstable_cache(
  async (locale: Locale, slug: string) => queryOne<BlogPost>(`SELECT * FROM blog_posts WHERE locale = $1 AND slug = $2 AND ${LIVE}`, [locale, slug]),
  ["post-by-slug"],
  { tags: [TAGS.posts], revalidate: HOUR }
);
export const getPublishedPost = cache((locale: Locale, slug: string) => loadPost(locale, slug));

export const getAllPublishedPostsForSitemap = unstable_cache(
  async () => query<{ locale: Locale; slug: string; updated_at: string }>(`SELECT locale, slug, updated_at FROM blog_posts WHERE ${LIVE}`),
  ["posts-sitemap"],
  { tags: [TAGS.posts], revalidate: HOUR }
);

export const getPostsPage = unstable_cache(
  async (locale: Locale, page: number, perPage = 9) => {
    const offset = (Math.max(1, page) - 1) * perPage;
    const [posts, count] = await Promise.all([
      query<BlogPost>(`SELECT ${LIST_COLS} FROM blog_posts WHERE locale = $1 AND ${LIVE} ORDER BY published_at DESC, id DESC LIMIT $2 OFFSET $3`, [locale, perPage, offset]),
      queryOne<{ n: string }>(`SELECT count(*)::text AS n FROM blog_posts WHERE locale = $1 AND ${LIVE}`, [locale]),
    ]);
    return { posts, totalPages: Math.max(1, Math.ceil(Number(count?.n || 0) / perPage)) };
  },
  ["posts-page"],
  { tags: [TAGS.posts], revalidate: HOUR }
);
