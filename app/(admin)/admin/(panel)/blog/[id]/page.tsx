import { notFound } from "next/navigation";
import PageTitle from "@/components/admin/PageTitle";
import PostForm from "@/components/admin/PostForm";
import { requireAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { BlogPost } from "@/lib/data";
import { siteUrl } from "@/lib/i18n";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAdmin();
  const post = await queryOne<BlogPost>("SELECT * FROM blog_posts WHERE id = $1", [Number((await params).id) || 0]);
  if (!post) notFound();
  return (
    <>
      <PageTitle title="Edit article" sub={post.locale === "ar" ? "Arabic article" : "English article"} />
      <PostForm post={post} locale={post.locale} defaultAuthor={s.name} siteUrl={siteUrl()} />
    </>
  );
}
