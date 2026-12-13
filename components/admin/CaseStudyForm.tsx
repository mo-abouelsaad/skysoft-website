"use client";

import Link from "next/link";
import { saveCaseStudyAction, type FormState } from "@/app/(admin)/admin/actions";
import type { CaseStudy } from "@/lib/data";
import { Alert, Field, ImageField, SubmitButton, inputCls, useFormAction } from "./ui";

export default function CaseStudyForm({ item }: { item?: CaseStudy }) {
  const { state, onSubmit, pending } = useFormAction<FormState>(saveCaseStudyAction);
  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="space-y-6">
        <Alert state={state} />
        <div className="grid gap-6 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">English</h2>
            <Field label="Title *"><input name="title_en" defaultValue={item?.title_en} required className={inputCls} /></Field>
            <Field label="Description *"><textarea name="description_en" defaultValue={item?.description_en} required rows={7} className={inputCls} /></Field>
          </div>
          <div className="space-y-4" dir="rtl">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600">العربية</h2>
            <Field label="العنوان *"><input name="title_ar" defaultValue={item?.title_ar} required className={inputCls} /></Field>
            <Field label="الوصف *"><textarea name="description_ar" defaultValue={item?.description_ar} required rows={7} className={inputCls} /></Field>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ImageField name="image_url" defaultValue={item?.image_url} label="Image" required />
          <Field label="Project link" hint="optional"><input name="link" type="url" defaultValue={item?.link ?? ""} placeholder="https://" dir="ltr" className={inputCls} /></Field>
          <Field label="Sort order" hint="lower shows first"><input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} className={inputCls} /></Field>
          <label className="flex items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? true} className="h-4 w-4 accent-brand-600" /> Show on website
          </label>
        </div>
        <div className="flex gap-3">
          <SubmitButton pending={pending} className="flex-1">{item ? "Save changes" : "Create case study"}</SubmitButton>
          <Link href="/admin/case-studies" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-50">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
