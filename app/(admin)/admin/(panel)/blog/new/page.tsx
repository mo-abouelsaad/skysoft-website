import PageTitle from "@/components/admin/PageTitle";
import PostForm from "@/components/admin/PostForm";
import { requireAdmin } from "@/lib/auth";
import { siteUrl } from "@/lib/i18n";

export default async function NewPost({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const s = await requireAdmin();
  const lang = (await searchParams).lang === "ar" ? "ar" : "en";
  return (
    <>
      <PageTitle title={lang === "ar" ? "New Arabic article" : "New English article"} />
      <PostForm locale={lang} defaultAuthor={s.name} siteUrl={siteUrl()} />
    </>
  );
}
