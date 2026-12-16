import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { PAGE_SIZE } from "@/lib/catalog-filter";
import { canonicalPage } from "@/lib/seo-text";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/boutique">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const [sp, products] = await Promise.all([searchParams, getProducts()]);
  return pageMetadata({
    locale,
    path: "/boutique",
    page: canonicalPage(sp, products.length, PAGE_SIZE),
    title: locale === "ar" ? "كل الأجهزة المنزلية: الأثمنة في المغرب" : "Tout l'électroménager : prix au Maroc",
    description: locale === "ar" ? `${products.length} جهازاً منزلياً مع التصفية حسب الماركة والثمن وفئة الطاقة: ثلاجات وغسالات ومكيفات وأفران. التوصيل في المغرب والدفع عند الاستلام.` : `${products.length} appareils à filtrer par marque, prix et classe énergétique : froid, lavage, cuisson, climatisation, TV. Livraison au Maroc, paiement à la réception.`,
  });
}

export default async function ShopPage({ searchParams }: PageProps<"/[lang]/boutique">) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.catalog.title, path: "/boutique" }]} />
      <div className="mt-8">
        <PageIntro eyebrow={dict.nav.shop} title={dict.catalog.title} text={dict.footer.tagline} />
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults products={products} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={["energyClass"]} basePath="/boutique" listName="shop" />
      </Suspense>
    </div>
  );
}
