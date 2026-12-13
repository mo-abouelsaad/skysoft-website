"use server";

import { query } from "@/lib/db";

export type ContactState = { ok: boolean; error?: boolean } | null;

export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot field: real visitors never fill it
  if (String(form.get("company_website") || "")) return { ok: true };

  const name = String(form.get("name") || "").trim().slice(0, 200);
  const email = String(form.get("email") || "").trim().slice(0, 200);
  const phone = String(form.get("phone") || "").trim().slice(0, 50);
  const message = String(form.get("message") || "").trim().slice(0, 5000);
  const locale = form.get("locale") === "ar" ? "ar" : "en";

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: true };

  await query("INSERT INTO contact_messages (name, email, phone, message, locale) VALUES ($1, $2, $3, $4, $5)", [name, email, phone || null, message, locale]);
  return { ok: true };
}
