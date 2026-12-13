"use client";

import Link from "next/link";
import { useState } from "react";
import { savePostAction, type FormState } from "@/app/(admin)/admin/actions";
import type { BlogPost } from "@/lib/data";
import { makeSlug } from "@/lib/slug";
import RichEditor from "./RichEditor";
import { Alert, Field, ImageField, SubmitButton, inputCls, useFormAction } from "./ui";

export default function PostForm({ post, locale, defaultAuthor, siteUrl }: { post?: BlogPost; locale: "en" | "ar"; defaultAuthor: string; siteUrl: string }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(savePostAction);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [seoTitle, setSeoTitle] = useState(post?.seo_title ?? "");
  const [seoDesc, setSeoDesc] = useState(post?.seo_description ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const dir = locale === "ar" ? "rtl" : "ltr";
  const finalSlug = slugTouched ? slug : makeSlug(title);
  const previewTitle = seoTitle || title || "Article title";
  const previewDesc = seoDesc || excerpt || "Meta description shown on Google search results.";

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="locale" value={locale} />

      <div className="min-w-0 space-y-6">
        <Alert state={state} />
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm" dir={dir}>
          <Field label={locale === "ar" ? "عنوان المقال *" : "Title *"}>
            <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} required className={`${inputCls} text-lg font-semibold`} />
          </Field>
          <Field label={locale === "ar" ? "مقتطف (يظهر في قائمة المقالات)" : "Excerpt (shown on the blog list)"} hint={`${excerpt.length}/500`}>
            <textarea name="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={500} rows={2} className={inputCls} />
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">{locale === "ar" ? "المحتوى *" : "Content *"}</span>
            <RichEditor name="content_html" defaultValue={post?.content_html ?? ""} dir={dir} />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">SEO</h2>
          <div className="rounded-xl border border-slate-200 p-4" dir={dir}>
            <p className="text-xs text-slate-500" dir="ltr">{siteUrl}/{locale}/blog/{finalSlug || "…"}</p>
            <p className="mt-1 truncate text-lg text-[#1a0dab]">{previewTitle} | Sky Soft</p>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{previewDesc}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2" dir={dir}>
            <Field label="SEO title" hint={`${seoTitle.length}/60`}><input name="seo_title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title} className={inputCls} /></Field>
            <Field label="Keywords" hint="comma separated"><input name="seo_keywords" defaultValue={post?.seo_keywords ?? ""} className={inputCls} /></Field>
            <Field label="Meta description" hint={`${seoDesc.length}/160`} className="md:col-span-2">
              <textarea name="seo_description" value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} rows={2} placeholder="Defaults to the excerpt" className={inputCls} />
            </Field>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Language</span>
            <span className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">{locale === "ar" ? "العربية (AR)" : "English (EN)"}</span>
          </div>
          <Field label="Status">
            <select name="status" defaultValue={post?.status ?? "draft"} className={inputCls}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field label="Publish date"><input type="date" name="published_at" defaultValue={post?.published_at ?? new Date().toISOString().slice(0, 10)} className={inputCls} /></Field>
          <Field label="Writer"><input name="author" defaultValue={post?.author ?? defaultAuthor} required className={inputCls} dir="auto" /></Field>
          <Field label="URL slug" hint="auto from title">
            <input name="slug" value={finalSlug} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} className={`${inputCls} font-mono text-sm`} dir="auto" />
          </Field>
        </div>
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ImageField name="cover_image_url" defaultValue={post?.cover_image_url ?? ""} label="Cover image" />
          <Field label="Cover image alt text" hint="for SEO & accessibility"><input name="cover_image_alt" defaultValue={post?.cover_image_alt ?? ""} className={inputCls} dir={dir} /></Field>
        </div>
        <div className="flex gap-3 xl:sticky xl:top-6">
          <SubmitButton pending={pending} className="flex-1">{post ? "Save article" : "Create article"}</SubmitButton>
          <Link href={`/admin/blog?lang=${locale}`} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
