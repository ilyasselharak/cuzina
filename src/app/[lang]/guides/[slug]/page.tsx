import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { absoluteUrl, SITE } from "@/lib/site";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap, getPosts, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guides/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) return { robots: { index: false } };
  return pageMetadata({ locale, path: `/guides/${p.slug}`, title: p.title[locale], description: p.excerpt[locale], image: p.cover, type: "article" });
}

export default function GuidePage(props: PageProps<"/[lang]/guides/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x pt-[calc(var(--header-h)+3rem)]"><div className="skeleton h-96" /></div>}>
      <Guide {...props} />
    </Suspense>
  );
}

async function Guide({ params }: PageProps<"/[lang]/guides/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [posts, boot, products] = await Promise.all([getPosts(), getBootstrap(), getProducts()]);
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = products.filter((x) => x.category === p.category).slice(0, 4);
  const cat = boot.categories.find((c) => c.slug === p.category);
  const blocks = p.body[locale].split(/\n{2,}/);
  return (
    <article className="pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title[locale],
          description: p.excerpt[locale],
          image: absoluteUrl(p.cover),
          datePublished: new Date(p.publishedAt).toISOString(),
          inLanguage: locale === "ar" ? "ar-MA" : "fr-MA",
          author: { "@type": "Organization", name: SITE.name },
          publisher: { "@id": `${SITE.url}/#organization` },
          mainEntityOfPage: absoluteUrl(localePath(locale, `/guides/${p.slug}`)),
        }}
      />
      <div className="container-x">
        <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.guides, path: "/guides" }, { name: p.title[locale], path: `/guides/${p.slug}` }]} />
        <header className="mx-auto mt-12 max-w-3xl text-center">
          <p className="eyebrow">{p.readingMinutes} {dict.home.minutes}</p>
          <h1 className="mt-5 text-headline font-medium text-forest">{p.title[locale]}</h1>
          <p className="mt-6 text-lg text-ink-600">{p.excerpt[locale]}</p>
        </header>
        <div className="relative mx-auto mt-14 aspect-[16/9] max-w-5xl overflow-hidden bg-forest">
          <Image src={p.cover} alt="" fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
        </div>
        <div className="prose-cuzina mx-auto mt-14 max-w-2xl text-[1.05rem]">
          {blocks.map((b, i) => (b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
        </div>
        {cat && (
          <p className="mx-auto mt-10 max-w-2xl">
            <Link href={localePath(locale, `/categorie/${cat.slug}`)} className="font-semibold text-champagne-800 hover:underline">{cat.name[locale]} →</Link>
          </p>
        )}
      </div>
      {related.length > 0 && (
        <section className="container-x mt-24">
          <h2 className="mb-10 text-title font-medium text-forest">{dict.product.related}</h2>
          <ProductGrid products={related} brands={boot.brands} whatsapp={boot.settings.whatsapp} listName={`guide_${p.slug}`} rail />
        </section>
      )}
    </article>
  );
}
