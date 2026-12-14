"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/revalidate";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { query, queryOne, getPool } from "@/lib/db";
import { cleanArticleHtml, stripHtml } from "@/lib/sanitize";
import { ALL_FIELDS } from "@/lib/content-defaults";
import { makeSlug } from "@/lib/slug";
import { clearHits, countHits, getClientIp, recordHit } from "@/lib/security";

export type FormState = { error?: string; ok?: string } | null;

const str = (f: FormData, k: string, max = 10_000) => String(f.get(k) ?? "").trim().slice(0, max);

function safeUrl(u: string) {
  if (!u) return "";
  if (u.startsWith("/")) return u;
  try {
    const url = new URL(u);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

/* ---------------- Auth ---------------- */
export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");

  // Lockout: 5 failed attempts per account, or 20 per IP, within 15 minutes.
  const ip = await getClientIp();
  const [byEmail, byIp] = await Promise.all([countHits(`login:${email}`, 15), countHits(`login-ip:${ip}`, 15)]);
  if (byEmail >= 5 || byIp >= 20) return { error: "Too many failed attempts. Please wait 15 minutes and try again." };

  const user = await queryOne<{ id: number; email: string; name: string; password_hash: string }>(
    "SELECT id, email, name, password_hash FROM admin_users WHERE lower(email) = $1",
    [email]
  );
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !ok) {
    await Promise.all([recordHit(`login:${email}`), recordHit(`login-ip:${ip}`)]);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    const left = 5 - (byEmail + 1);
    return { error: left > 0 && left <= 2 ? `Invalid email or password. ${left} attempt(s) left before a 15-minute lock.` : "Invalid email or password" };
  }
  if ((process.env.AUTH_SECRET || "").length < 16) {
    console.error("AUTH_SECRET is missing or shorter than 16 characters — cannot create admin session.");
    return { error: "Server setup error: AUTH_SECRET is not set (or is shorter than 16 characters). Add it to your environment variables and redeploy." };
  }
  await clearHits(`login:${email}`);
  await createSession({ uid: user.id, email: user.email, name: user.name });
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 8) return { error: "New password must be at least 8 characters" };
  const user = await queryOne<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE id = $1", [s.uid]);
  if (!user || !(await bcrypt.compare(current, user.password_hash))) return { error: "Current password is incorrect" };
  await query("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [await bcrypt.hash(next, 12), s.uid]);
  return { ok: "Password updated" };
}

export async function createAdminAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(form, "email", 200).toLowerCase();
  const name = str(form, "name", 100) || "Admin";
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email" };
  if (password.length < 8) return { error: "Password must be at least 8 characters" };
  try {
    await query("INSERT INTO admin_users (email, name, password_hash) VALUES ($1, $2, $3)", [email, name, await bcrypt.hash(password, 12)]);
  } catch {
    return { error: "An admin with this email already exists" };
  }
  revalidatePath("/admin/account");
  return { ok: `Admin ${email} created` };
}

/* ---------------- Case studies ---------------- */
export async function saveCaseStudyAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(form.get("id")) || null;
  const data = {
    title_en: str(form, "title_en", 200),
    title_ar: str(form, "title_ar", 200),
    description_en: str(form, "description_en", 3000),
    description_ar: str(form, "description_ar", 3000),
    image_url: safeUrl(str(form, "image_url", 1000)),
    link: safeUrl(str(form, "link", 1000)) || null,
    sort_order: Number(form.get("sort_order")) || 0,
    is_published: form.get("is_published") === "on",
  };
  if (!data.title_en || !data.title_ar) return { error: "Title is required in both English and Arabic" };
  if (!data.description_en || !data.description_ar) return { error: "Description is required in both English and Arabic" };
  if (!data.image_url) return { error: "Please upload an image or paste a valid image URL" };
  if (str(form, "link") && !data.link) return { error: "The project link must be a valid http(s) URL" };

  const values = [data.title_en, data.title_ar, data.description_en, data.description_ar, data.image_url, data.link, data.sort_order, data.is_published];
  if (id) {
    await query(
      `UPDATE case_studies SET title_en=$1, title_ar=$2, description_en=$3, description_ar=$4, image_url=$5, link=$6, sort_order=$7, is_published=$8, updated_at=now() WHERE id=$9`,
      [...values, id]
    );
  } else {
    await query(
      `INSERT INTO case_studies (title_en, title_ar, description_en, description_ar, image_url, link, sort_order, is_published) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      values
    );
  }
  revalidateSite("cases");
  redirect("/admin/case-studies?saved=1");
}

export async function deleteCaseStudyAction(form: FormData) {
  await requireAdmin();
  await query("DELETE FROM case_studies WHERE id = $1", [Number(form.get("id"))]);
  revalidateSite("cases");
  redirect("/admin/case-studies?deleted=1");
}

/* ---------------- Blog ---------------- */
export async function savePostAction(_prev: FormState, form: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const id = Number(form.get("id")) || null;
  const locale = form.get("locale") === "ar" ? "ar" : "en";
  const title = str(form, "title", 250);
  const slug = makeSlug(str(form, "slug", 200) || title);
  const content_html = cleanArticleHtml(String(form.get("content_html") ?? ""));
  const excerpt = str(form, "excerpt", 500) || stripHtml(content_html).slice(0, 180);
  const status = form.get("status") === "published" ? "published" : "draft";
  const published_at = /^\d{4}-\d{2}-\d{2}$/.test(str(form, "published_at")) ? str(form, "published_at") : new Date().toISOString().slice(0, 10);
  const author = str(form, "author", 120) || s.name;
  const cover = safeUrl(str(form, "cover_image_url", 1000)) || null;

  if (!title) return { error: "Title is required" };
  if (!slug) return { error: "Slug is required" };
  if (!stripHtml(content_html)) return { error: "Article content is empty" };

  const values = [
    locale, slug, title, excerpt, content_html, cover, str(form, "cover_image_alt", 250) || null, author, published_at, status,
    str(form, "seo_title", 120) || null, str(form, "seo_description", 300) || null, str(form, "seo_keywords", 300) || null,
  ];
  try {
    if (id) {
      await query(
        `UPDATE blog_posts SET locale=$1, slug=$2, title=$3, excerpt=$4, content_html=$5, cover_image_url=$6, cover_image_alt=$7, author=$8,
           published_at=$9, status=$10, seo_title=$11, seo_description=$12, seo_keywords=$13, updated_at=now() WHERE id=$14`,
        [...values, id]
      );
    } else {
      await query(
        `INSERT INTO blog_posts (locale, slug, title, excerpt, content_html, cover_image_url, cover_image_alt, author, published_at, status, seo_title, seo_description, seo_keywords)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        values
      );
    }
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "23505") return { error: `Another ${locale.toUpperCase()} article already uses the slug "${slug}"` };
    throw e;
  }
  revalidateSite("posts");
  redirect(`/admin/blog?lang=${locale}&saved=1`);
}

export async function deletePostAction(form: FormData) {
  await requireAdmin();
  const row = await queryOne<{ locale: string }>("DELETE FROM blog_posts WHERE id = $1 RETURNING locale", [Number(form.get("id"))]);
  revalidateSite("posts");
  redirect(`/admin/blog?lang=${row?.locale ?? "en"}&deleted=1`);
}

/* ---------------- Website content ---------------- */
export async function saveContentAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    for (const f of ALL_FIELDS) {
      if (!form.has(`${f.key}__en`) && !form.has(`${f.key}__shared`)) continue;
      const en = f.shared ? str(form, `${f.key}__shared`, 5000) : str(form, `${f.key}__en`, 5000);
      const ar = f.shared ? en : str(form, `${f.key}__ar`, 5000);
      await client.query(
        `INSERT INTO site_settings (key, value_en, value_ar, updated_at) VALUES ($1, $2, $3, now())
         ON CONFLICT (key) DO UPDATE SET value_en = EXCLUDED.value_en, value_ar = EXCLUDED.value_ar, updated_at = now()`,
        [f.key, en, ar]
      );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  revalidateSite("content");
  return { ok: "Website content saved" };
}

/* ---------------- Messages ---------------- */
export async function toggleMessageReadAction(form: FormData) {
  await requireAdmin();
  await query("UPDATE contact_messages SET is_read = NOT is_read WHERE id = $1", [Number(form.get("id"))]);
  revalidatePath("/admin/messages");
}

export async function deleteMessageAction(form: FormData) {
  await requireAdmin();
  await query("DELETE FROM contact_messages WHERE id = $1", [Number(form.get("id"))]);
  revalidatePath("/admin/messages");
}
