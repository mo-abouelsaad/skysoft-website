"use client";

import { startTransition, useActionState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { sendContactMessage, type ContactState } from "./actions";
import type { Dictionary, Locale } from "@/lib/i18n";

const input = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10";

export default function ContactForm({ locale, t }: { locale: Locale; t: Dictionary }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, null);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-emerald-50 p-10 text-center text-emerald-800">
        <CheckCircle2 className="h-12 w-12" />
        <p className="mt-4 text-lg font-medium">{t.contact.success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.contact.name}</span>
        <input name="name" required className={input} />
      </label>
      <label className="sm:col-span-1">
        <span className="mb-2 block text-sm font-medium">{t.contact.emailField}</span>
        <input name="email" type="email" required dir="ltr" className={input} />
      </label>
      <label className="sm:col-span-2">
        <span className="mb-2 block text-sm font-medium">{t.contact.phoneField}</span>
        <input name="phone" type="tel" dir="ltr" className={input} />
      </label>
      <label className="sm:col-span-2">
        <span className="mb-2 block text-sm font-medium">{t.contact.message}</span>
        <textarea name="message" required rows={5} className={input} />
      </label>
      {state?.error && <p className="text-sm text-red-600 sm:col-span-2">{t.contact.error}</p>}
      <button disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gradient px-7 py-3.5 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:shadow-brand-500/50 disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
        {pending ? t.contact.sending : t.contact.send} <Send className={`h-4 w-4 ${locale === "ar" ? "-scale-x-100" : ""}`} />
      </button>
    </form>
  );
}
