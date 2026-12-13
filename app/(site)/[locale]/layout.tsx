import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource-variable/cairo";
import "../../globals.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { dir, getDictionary, isLocale, locales, siteUrl } from "@/lib/i18n";
import { getContent } from "@/lib/data";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#0a1b33" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = await getContent(locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${c.site_name} — ${c.site_tagline}`, template: `%s | ${c.site_name}` },
    description: c.seo_description,
    applicationName: c.site_name,
  };
}

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const c = await getContent(locale);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: c.site_name,
    url: siteUrl(),
    logo: `${siteUrl()}/brand/logo.png`,
    email: c.contact_email,
    telephone: c.contact_phone,
    address: { "@type": "PostalAddress", addressLocality: "Alexandria", addressCountry: "EG" },
  };

  return (
    <html lang={locale} dir={dir(locale)}>
      <body className="min-h-screen bg-white">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <Header locale={locale} t={t} />
        <main>{children}</main>
        <Footer locale={locale} t={t} c={c} />
        <WhatsAppButton number={c.contact_whatsapp} message={c.whatsapp_message} label={t.common.whatsapp} />
      </body>
    </html>
  );
}
