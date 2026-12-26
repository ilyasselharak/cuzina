import type { Metadata, Viewport } from "next";
import { Cairo, Manrope } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";
import { AnalyticsScripts } from "@/components/layout/analytics-scripts";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { CompareBar } from "@/components/layout/compare-bar";
import { Footer } from "@/components/layout/footer";
import { GtmHead } from "@/components/layout/gtm-head";
import { Header } from "@/components/layout/header";
import { ConvexProvider } from "@/components/providers/convex";
import { I18nProvider } from "@/components/providers/i18n";
import { dir, isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";
import { rankBrands } from "@/lib/brand-text";
import { isDemo } from "@/lib/demo";
import { genuineDiscount } from "@/lib/money";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

/** Locale-specific shell (ar/fr are both prerendered at build): allowed to block on navigation. */
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  const { settings } = await getBootstrap();
  const verification = settings.analytics.gscVerification || process.env.GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE.url),
    title: { default: dict.meta.homeTitle, template: "%s · CUZINA" },
    description: dict.meta.homeDescription,
    applicationName: "CUZINA",
    formatDetection: { telephone: false },
    verification: verification ? { google: verification } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#142D26",
  width: "device-width",
  initialScale: 1,
};

/** Cuzina's own Google Tag Manager container; the ID typed in admin → Paramètres replaces it. */
const DEFAULT_GTM_ID = "GTM-KZWVMSF4";

export default async function LocaleLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLocale();
  const dict = getDictionary(lang);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  const hasDemo = products.some(isDemo);
  const hasOffers = products.some((p) => genuineDiscount(p.price, p.compareAtPrice));
  const a = boot.settings.analytics;
  const gtm = a.gtm || process.env.NEXT_PUBLIC_GTM_ID || DEFAULT_GTM_ID;
  const navCategories = boot.categories.map(({ slug, name, tagline, image, synonyms }) => ({ slug, name, tagline, image, synonyms }));
  return (
    <html lang={lang} dir={dir(lang)} className={`${manrope.variable} ${cairo.variable}`}>
      <head>
        <GtmHead id={gtm} />
      </head>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only z-[100] bg-forest px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
          {dict.nav.skip}
        </a>
        <I18nProvider locale={lang} dict={dict}>
          <ConvexProvider>
            <Suspense fallback={<div className="fixed inset-x-0 top-0 z-50 h-[var(--header-h)]" aria-hidden />}>
              <Header categories={navCategories} brands={rankBrands(boot.brands, products).slice(0, 12).map(({ slug, name }) => ({ slug, name }))} hasOffers={hasOffers} hasDemo={hasDemo} />
            </Suspense>
            <main id="main">{children}</main>
            <Footer locale={lang} dict={dict} categories={boot.categories} settings={boot.settings} hasDemo={hasDemo} />
            <CartDrawer whatsapp={boot.settings.whatsapp} />
            <Suspense>
              <CompareBar />
            </Suspense>
            <AnalyticsScripts ga4={a.ga4 || process.env.NEXT_PUBLIC_GA4_ID} gtm={gtm} metaPixel={a.metaPixel || process.env.NEXT_PUBLIC_META_PIXEL_ID} />
          </ConvexProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
