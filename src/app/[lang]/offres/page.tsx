import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { genuineDiscount } from "@/lib/money";
import { buildMetadata } from "@/lib/seo";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateMetadata({ params }: PageProps<"/[lang]/offres">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return buildMetadata({ locale, path: "/offres", title: locale === "ar" ? "عروض وتخفيضات الأجهزة المنزلية" : "Offres et promotions électroménager", description: locale === "ar" ? "تخفيضات حقيقية على أسعار حقيقية." : "Des remises réelles sur des prix réellement pratiqués." });
}

export default async function OffersPage({ searchParams }: PageProps<"/[lang]/offres">) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  const offers = products.filter((p) => genuineDiscount(p.price, p.compareAtPrice));
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <PageIntro eyebrow={dict.home.offers} title={dict.home.offersTitle} text={dict.home.offersText} />
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults products={offers} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={[]} basePath="/offres" listName="offers" />
      </Suspense>
    </div>
  );
}
