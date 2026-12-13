import Link from "next/link";
import { PageHero, PostCard } from "@/components/site/Sections";
import { getPostsPage } from "@/lib/data";
import { resolvePage, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, t, c } = await resolvePage(params);
  return buildMetadata({ locale, path: "/blog", title: t.blog.title, description: t.blog.intro, siteName: c.site_name, translated: true });
}

export default async function BlogPage({ params, searchParams }: LocaleParams & { searchParams: Promise<{ page?: string }> }) {
  const { locale, t } = await resolvePage(params);
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { posts, totalPages } = await getPostsPage(locale, page);
  return (
    <>
      <PageHero eyebrow={t.blog.eyebrow} title={t.blog.title} intro={t.blog.intro} />
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        {posts.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-300 p-16 text-center text-muted">{t.blog.empty}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} locale={locale} t={t} />)}
          </div>
        )}
        {totalPages > 1 && (
          <nav className="mt-14 flex justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={`/${locale}/blog${n > 1 ? `?page=${n}` : ""}`} aria-current={n === page ? "page" : undefined}
                className={`grid h-11 w-11 place-items-center rounded-full font-semibold ${n === page ? "bg-navy-900 text-white" : "border border-slate-200 hover:border-brand-500"}`}>
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </>
  );
}
