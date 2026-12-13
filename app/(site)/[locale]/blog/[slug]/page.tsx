/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { PostCard } from "@/components/site/Sections";
import { getPublishedPost, getPublishedPosts, getContent } from "@/lib/data";
import { formatDate, getDictionary, isLocale, siteUrl, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getPublishedPost(locale, decodeURIComponent(slug));
  if (!post) notFound();
  return { locale: locale as Locale, post };
}

export async function generateMetadata({ params }: Props) {
  const { locale, post } = await load(params);
  const c = await getContent(locale);
  return buildMetadata({
    locale,
    path: `/blog/${post.slug}`,
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    keywords: post.seo_keywords,
    image: post.cover_image_url,
    siteName: c.site_name,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: new Date(post.updated_at).toISOString(),
    authors: [post.author],
    translated: false,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, post } = await load(params);
  const t = getDictionary(locale);
  const more = (await getPublishedPosts(locale, 4)).filter((p) => p.id !== post.id).slice(0, 3);
  const url = `${siteUrl()}/${locale}/blog/${post.slug}`;
  const image = post.cover_image_url ? (post.cover_image_url.startsWith("http") ? post.cover_image_url : `${siteUrl()}${post.cover_image_url}`) : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image,
    datePublished: post.published_at,
    dateModified: new Date(post.updated_at).toISOString(),
    inLanguage: locale,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Sky Soft", logo: { "@type": "ImageObject", url: `${siteUrl()}/brand/logo.png` } },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <header className="relative overflow-hidden bg-navy-950 text-white">
          <div className="absolute inset-0 bg-grid" />
          <div className="absolute -top-32 end-0 h-80 w-80 rounded-full bg-brand-500/30 blur-[100px]" />
          <div className={`relative mx-auto max-w-3xl px-5 pt-16 lg:px-0 ${post.cover_image_url ? "pb-36" : "pb-16"}`}>
            <Link href={`/${locale}/blog`} className="inline-flex items-center gap-2 text-sm font-medium text-sky-cyan hover:text-white">
              <ArrowLeft className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} /> {t.blog.back}
            </Link>
            <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-300">
              <span className="flex items-center gap-2"><UserRound className="h-4 w-4 text-sky-cyan" />{t.common.by} {post.author}</span>
              <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-sky-cyan" /><time dateTime={post.published_at}>{formatDate(post.published_at, locale)}</time></span>
            </div>
          </div>
        </header>

        {post.cover_image_url && (
          <div className="relative mx-auto -mt-24 max-w-4xl px-5 lg:px-0">
            <img src={post.cover_image_url} alt={post.cover_image_alt || post.title} className="aspect-[16/8] w-full rounded-3xl object-cover shadow-2xl shadow-navy-900/20" />
          </div>
        )}

        <div
          className="article-body prose prose-lg prose-slate mx-auto max-w-3xl px-5 py-14 prose-headings:font-bold prose-headings:text-navy-900 prose-a:text-brand-600 prose-blockquote:border-brand-500 prose-img:mx-auto lg:px-0"
          dangerouslySetInnerHTML={{ __html: post.content_html }}
        />
      </article>

      {more.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="mb-10 text-3xl font-bold">{t.blog.related}</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => <PostCard key={p.id} post={p} locale={locale} t={t} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
