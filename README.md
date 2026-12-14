# Sky Soft — Website & Admin Panel

Bilingual (English / Arabic) company website built with **Next.js 16 (App Router)**, **Tailwind CSS 4** and **Neon Postgres**.

## Features

- **Public site** in English (`/en`) and Arabic (`/ar`, full RTL): Home, Services, Case Studies, About Us, Blog, Contact Us
- Visitors are sent to `/ar` or `/en` automatically based on their browser language; the choice is remembered
- **Floating WhatsApp button** (bottom-left) on every public page
- **Case studies**: title, description (EN + AR), image, optional link, order, show/hide
- **Blog**: separate articles per language, rich-text editor (saved as sanitized HTML), cover image, writer, date, draft/published, SEO title, meta description, keywords
- **SEO**: per-page titles & descriptions, canonical URLs, `hreflang`, Open Graph & Twitter cards, JSON-LD (Organization + BlogPosting), `sitemap.xml`, `robots.txt`
- **Admin panel** (`/admin`): login, dashboard, CRUD for case studies and articles, editor for all website text (EN + AR), contact-form inbox, password change, multiple admins
- Image uploads are auto-optimized (resized to max 1920px, converted to WebP) and stored on Vercel Blob, or in Postgres if Blob isn't configured
- **Fast**: database results are cached and refreshed instantly when you save in the admin panel
- **Email alerts** for every contact message + a confirmation email to the customer in their language (Resend)
- **Security**: login lockout after 5 failed attempts, contact-form rate limit (5/hour per IP) + optional Cloudflare Turnstile captcha, strict security headers (CSP, HSTS, frame protection)

## 1. Create the Neon database

1. Sign in at [neon.tech](https://neon.tech) and create a project.
2. Open **Connect**, choose the **pooled** connection, and copy the connection string.

## 2. Configure environment

```bash
cp .env.example .env
```

Fill in `DATABASE_URL`, `AUTH_SECRET` (run `openssl rand -base64 48`), `NEXT_PUBLIC_SITE_URL`, and the first admin's `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## 3. Install, migrate, run

```bash
npm install
npm run db:migrate      # creates tables + first admin + sample content (only if empty)
npm run dev             # http://localhost:3000  — admin at http://localhost:3000/admin
```

Use `npm run db:migrate -- --no-seed` to skip the sample case studies and articles.

Reset or add an admin from the terminal:

```bash
npm run create-admin -- admin@skysofteg.com "NewStrongPassword" "Your Name"
```

## 4. Optional features (recommended)

All of these are switched on just by adding environment variables (see `.env.example`):

| Feature | What to do | Variables |
|---|---|---|
| Email alerts | Create a free [Resend](https://resend.com) account, verify `skysofteg.com` (add the DNS records it shows), create an API key | `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_NOTIFY_EMAIL` |
| Image CDN | Vercel project → **Storage → Create → Blob**, connect it to the project | `BLOB_READ_WRITE_TOKEN` (added automatically) |
| Spam protection | [Cloudflare dashboard](https://dash.cloudflare.com) → **Turnstile → Add widget**, add your domain | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |

After adding variables on Vercel, **redeploy**.

## 5. Deploy (Vercel recommended)

1. Push this folder to a GitHub repository and import it in Vercel.
2. Add the same environment variables (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`).
3. Run `npm run db:migrate` against the production database (once, and again after updates that change `db/schema.sql`) (from your computer with the production `DATABASE_URL`).
4. Point `skysofteg.com` to Vercel and set `NEXT_PUBLIC_SITE_URL=https://skysofteg.com`.

## Project structure

```
app/(site)/[locale]/     public pages (en / ar)
app/(admin)/admin/       admin panel + server actions (actions.ts)
app/api/                 image upload & media serving
components/site/         header, footer, WhatsApp button, sections
components/admin/        forms, rich-text editor, image picker
lib/content-defaults.ts  every editable text key with its default EN/AR text
lib/i18n.ts              UI translations (buttons, labels, navigation)
db/schema.sql            database schema
scripts/                 migrate & create-admin
proxy.ts                 language redirect + admin route protection
```

### Adding more editable text
Add a field to `lib/content-defaults.ts` — it appears automatically in **Admin → Website Content** — then use `c.your_key` in a page.

### Images
Uploaded images live in the `media` table. Neon's free tier has 0.5 GB of storage, which is plenty for a company site; if you later upload many large images, switch `app/api/admin/upload/route.ts` to Vercel Blob or S3.
