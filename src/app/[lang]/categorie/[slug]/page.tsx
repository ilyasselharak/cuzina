import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { PAGE_SIZE } from "@/lib/catalog-filter";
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
  if (!c) return { robots: { index: false } };
  const title = locale === "ar" ? `${c.name.ar} بأفضل الأسعار في المغرب` : `${c.name.fr} au meilleur prix au Maroc`;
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
  return (
    <>
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.shop, path: "/boutique" }, { name: c.name[locale], path: `/categorie/${c.slug}` }]} />
      <div className="mt-8">
        <PageIntro eyebrow={c.tagline[locale]} title={c.name[locale]} text={c.description[locale]} />
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults products={products} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={c.filters} basePath={`/categorie/${c.slug}`} listName={`category_${c.slug}`} />
      </Suspense>
      {guide && (
        <aside className="mt-24 grid gap-6 border-t border-line pt-12 md:grid-cols-[1fr_2fr]">
          <p className="eyebrow">{dict.home.guides}</p>
          <div>
            <Link href={localePath(locale, `/guides/${guide.slug}`)} className="text-title font-medium text-forest hover:underline">{guide.title[locale]}</Link>
            <p className="mt-3 max-w-xl text-ink-600">{guide.excerpt[locale]}</p>
          </div>
        </aside>
      )}
    </>
  );
}
