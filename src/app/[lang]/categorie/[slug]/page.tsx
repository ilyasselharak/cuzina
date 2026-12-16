import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { RichText } from "@/components/ui/rich-text";
import { PAGE_SIZE, parseFilters } from "@/lib/catalog-filter";
import { isDemo, withoutDemo } from "@/lib/demo";
import { itemListLd } from "@/lib/structured-data";
import { truncate } from "@/lib/seo";
import { canonicalPage } from "@/lib/seo-text";
import { getBootstrap, getCategory, getPosts, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateStaticParams() {
  const { categories } = await getBootstrap();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/categorie/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const c = await getCategory(slug);
  if (!c) notFound();
  const title = locale === "ar" ? `${c.name.ar} في المغرب: الأثمنة والموديلات` : `${c.name.fr} au Maroc : prix et modèles`;
  const [sp, all] = await Promise.all([searchParams, getProducts()]);
  const page = canonicalPage(sp, all.filter((p) => p.category === c.slug).length, PAGE_SIZE);
  return pageMetadata({ locale, path: `/categorie/${c.slug}`, page, title, description: truncate(c.description[locale], 160), image: c.image });
}

export default function CategoryPage(props: PageProps<"/[lang]/categorie/[slug]">) {
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <Suspense fallback={<><div className="skeleton h-3 w-48" /><div className="skeleton mb-12 mt-10 h-24" /><CatalogSkeleton /></>}>
        <Category {...props} />
      </Suspense>
    </div>
  );
}

async function Category({ params, searchParams }: PageProps<"/[lang]/categorie/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, all, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const c = boot.categories.find((x) => x.slug === slug);
  if (!c) notFound();
  const products = all.filter((p) => p.category === c.slug);
  const guide = posts.find((p) => p.category === c.slug);
  const page = parseFilters(await searchParams).page;
  const advice = page === 1 ? c.guide?.[locale]?.trim() : "";
  const others = boot.categories.filter((x) => x.slug !== c.slug && Math.abs(x.order - c.order) <= 3).slice(0, 6);
  return (
    <>
      {products.some((p) => !isDemo(p)) && <JsonLd data={itemListLd(c.name[locale], withoutDemo(products).slice(0, PAGE_SIZE), locale)} />}
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.shop, path: "/boutique" }, { name: c.name[locale], path: `/categorie/${c.slug}` }]} />
      <div className="mt-8">
        <PageIntro eyebrow={c.tagline[locale]} title={c.name[locale]} text={c.description[locale]} />
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults products={products} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={c.filters} basePath={`/categorie/${c.slug}`} listName={`category_${c.slug}`} />
      </Suspense>
      {advice && (
        <section className="mt-24 grid gap-6 border-t border-line pt-12 md:grid-cols-[1fr_2fr]" aria-label={dict.catalog.advice}>
          <p className="eyebrow">{dict.catalog.advice}</p>
          <div className="prose-cuzina max-w-2xl [&>h2:first-child]:mt-0">
            <RichText text={advice} />
          </div>
        </section>
      )}
      {guide && (
        <aside className="mt-24 grid gap-6 border-t border-line pt-12 md:grid-cols-[1fr_2fr]">
          <p className="eyebrow">{dict.home.guides}</p>
          <div>
            <Link href={localePath(locale, `/guides/${guide.slug}`)} className="text-title font-medium text-forest hover:underline">{guide.title[locale]}</Link>
            <p className="mt-3 max-w-xl text-ink-600">{guide.excerpt[locale]}</p>
          </div>
        </aside>
      )}
      {others.length > 0 && (
        <nav className="mt-16 border-t border-line pt-10" aria-label={dict.nav.categories}>
          <p className="eyebrow">{dict.catalog.seeAlso}</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {others.map((x) => (
              <li key={x.slug}>
                <Link href={localePath(locale, `/categorie/${x.slug}`)} className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[0.85rem] font-semibold text-forest transition hover:border-forest">{x.name[locale]}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
