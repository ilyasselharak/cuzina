import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isDemo } from "@/lib/demo";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { PAGE_SIZE } from "@/lib/catalog-filter";
import { canonicalPage } from "@/lib/seo-text";
import { getBootstrap, getBrand, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateStaticParams() {
  const { brands } = await getBootstrap();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/marques/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const b = await getBrand(slug);
  if (!b) return { robots: { index: false } };
  const [sp, all] = await Promise.all([searchParams, getProducts()]);
  const page = canonicalPage(sp, all.filter((p) => p.brand === b.slug).length, PAGE_SIZE);
  return pageMetadata({ locale, path: `/marques/${b.slug}`, page, title: locale === "ar" ? `منتجات ${b.name} في المغرب` : `${b.name} — électroménager au Maroc`, description: b.description[locale], noindex: isDemo(b) });
}

export default function BrandPage(props: PageProps<"/[lang]/marques/[slug]">) {
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <Suspense fallback={<CatalogSkeleton />}>
        <BrandContent {...props} />
      </Suspense>
    </div>
  );
}

async function BrandContent({ params, searchParams }: PageProps<"/[lang]/marques/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, all] = await Promise.all([getBootstrap(), getProducts()]);
  const b = boot.brands.find((x) => x.slug === slug);
  if (!b) notFound();
  return (
    <>
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.brands, path: "/marques" }, { name: b.name, path: `/marques/${b.slug}` }]} />
      <div className="mt-8">
        <PageIntro eyebrow={b.origin[locale]} title={b.name} text={b.description[locale]} />
      </div>
      <CatalogResults products={all.filter((p) => p.brand === b.slug)} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={[]} basePath={`/marques/${b.slug}`} listName={`brand_${b.slug}`} />
    </>
  );
}
