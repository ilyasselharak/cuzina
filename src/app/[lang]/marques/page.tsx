import type { Metadata } from "next";
import Link from "next/link";
import { isLocale, localePath } from "@/lib/i18n/config";
import { brandDescription, rankBrands } from "@/lib/brand-text";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { PageIntro } from "@/components/catalog/catalog-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/marques">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({ locale, path: "/marques", title: locale === "ar" ? "ماركات الأجهزة المنزلية في المغرب" : "Marques d'électroménager au Maroc", description: locale === "ar" ? "كل ماركات الأجهزة المنزلية في كوزينا: Daiko وLG وSamsung وBosch وغيرها، مع عدد الأجهزة والأثمنة بالدرهم." : "Toutes les marques d'électroménager vendues par CUZINA : Daiko, LG, Samsung, Bosch, Candy, Moulinex… avec leurs appareils et leurs prix." });
}

export default async function BrandsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <PageIntro eyebrow={dict.home.brands} title={dict.home.brandsTitle} />
      <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {rankBrands(boot.brands, products).map((b) => (
          <li key={b.slug} className="bg-ivory">
            <Link href={localePath(locale, `/marques/${b.slug}`)} className="group block p-10 transition hover:bg-forest">
              <p className="text-2xl font-semibold tracking-[0.06em] text-forest group-hover:text-ivory" dir="ltr">{b.name}</p>
              <p className="mt-3 text-sm text-ink-600 group-hover:text-ivory/70">{brandDescription(b, products, boot.categories, locale)}</p>
              <p className="mt-6 text-xs font-semibold text-champagne-800 group-hover:text-champagne">{products.filter((p) => p.brand === b.slug).length} {dict.home.products} →</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
