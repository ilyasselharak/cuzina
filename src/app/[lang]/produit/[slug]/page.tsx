import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ProductGallery } from "@/components/product/gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { JsonLd } from "@/components/seo/json-ld";
import { isDemo } from "@/lib/demo";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { RichText } from "@/components/ui/rich-text";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { truncate } from "@/lib/seo";
import { productDescription, productTitle, type ProductSeoInput } from "@/lib/seo-text";
import { productLd } from "@/lib/structured-data";
import type { Product, Spec } from "@/lib/types";
import { getBootstrap, getProduct, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/produit/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const data = await getProduct(slug);
  if (!data) return { title: "404", robots: { index: false } };
  const p = data.product;
  const { brands } = await getBootstrap();
  const seo: ProductSeoInput = {
    name: p.name,
    short: p.short,
    modelRef: p.modelRef,
    brandName: brands.find((b) => b.slug === p.brand)?.name ?? "",
    price: p.price,
    warrantyMonths: p.warrantyMonths,
  };
  const ownTitle = p.seo?.title?.[locale]?.trim();
  const ownDescription = p.seo?.description?.[locale]?.trim();
  return pageMetadata({
    locale,
    path: `/produit/${p.slug}`,
    title: ownTitle || productTitle(seo, locale),
    absoluteTitle: !ownTitle,
    description: ownDescription ? truncate(ownDescription, 160) : productDescription(seo, locale),
    image: p.images[0]?.src,
    canonical: p.seo?.canonical,
    noindex: isDemo(p),
  });
}

function groupSpecs(specs: Spec[], locale: Locale) {
  const groups = new Map<string, Spec[]>();
  for (const s of specs) {
    const k = s.group[locale] || s.group.fr;
    groups.set(k, [...(groups.get(k) ?? []), s]);
  }
  return [...groups.entries()];
}

/**
 * Product pages favour LCP over a shared navigation shell: every known slug is prerendered as
 * complete static HTML (no Suspense swap before the hero image can paint). Unknown slugs render
 * on demand and are then cached.
 */
export const instant = false;

export default function ProductPage({ params }: PageProps<"/[lang]/produit/[slug]">) {
  return <ProductContent params={params} />;
}

async function ProductContent({ params }: Pick<PageProps<"/[lang]/produit/[slug]">, "params">) {
  const { slug } = await params;
  const locale = await getLocale();
  const [data, boot, all] = await Promise.all([getProduct(slug), getBootstrap(), getProducts()]);
  if (!data) notFound();
  const { product: p, reviews } = data;
  const dict = getDictionary(locale);
  const brand = boot.brands.find((b) => b.slug === p.brand) ?? null;
  const category = boot.categories.find((c) => c.slug === p.category);
  const related: Product[] = [...all.filter((x) => x.category === p.category && x.slug !== p.slug), ...all.filter((x) => x.brand === p.brand && x.category !== p.category)].slice(0, 4);
  const fee = Math.max(0, ...boot.deliveryZones.map((z) => z.fee));
  const crumbs = [
    { name: dict.nav.home, path: "/" },
    ...(category ? [{ name: category.name[locale], path: `/categorie/${category.slug}` }] : []),
    { name: p.name[locale], path: `/produit/${p.slug}` },
  ];

  return (
    <>
      {/* Fictional demo products get no Product/Offer structured data (they are also noindex). */}
      {!isDemo(p) && <JsonLd data={productLd(p, brand, locale, reviews, { fee }, category?.name[locale])} />}
      <div className="container-x pb-16 pt-[calc(var(--header-h)+1.75rem)]">
        <Breadcrumbs locale={locale} items={crumbs} label={dict.nav.home} />
        <div className="mt-7 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16 xl:gap-24">
          <ProductGallery product={p} />
          <PurchasePanel product={p} brandName={brand?.name ?? p.brand} categoryName={category?.name[locale] ?? ""} whatsapp={boot.settings.whatsapp} codEnabled={boot.settings.codEnabled} />
        </div>
      </div>

      {p.hotspots.length > 0 && (
        <section className="bg-forest py-20 text-ivory sm:py-24" aria-labelledby="features-title">
          <div className="container-x">
            <p className="eyebrow !text-champagne">{dict.product.features}</p>
            <h2 id="features-title" className="mt-4 max-w-3xl text-[clamp(1.7rem,3.2vw,2.8rem)] font-medium leading-tight tracking-tight">{p.short[locale]}</h2>
            <ol className="mt-14 grid gap-px bg-ivory/15 sm:grid-cols-2 lg:grid-cols-3">
              {p.hotspots.map((h, i) => (
                <li key={h.id} className="bg-forest p-7">
                  <span className="font-mono text-sm text-champagne" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-xl font-medium">{h.title[locale]}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ivory/70">{h.text[locale]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <div className="container-x grid gap-16 py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-24 sm:py-24">
        <section aria-labelledby="desc-title">
          <h2 id="desc-title" className="text-title font-medium text-forest">{dict.product.description}</h2>
          <div className="prose-cuzina mt-6 max-w-xl">
            <RichText text={p.description[locale]} as="h3" />
          </div>
        </section>
        <section aria-labelledby="specs-title">
          <h2 id="specs-title" className="text-title font-medium text-forest">{dict.product.specs}</h2>
          <div className="mt-6 space-y-8">
            {groupSpecs(p.specs, locale).map(([group, rows]) => (
              <table key={group} className="w-full text-[0.9rem]">
                <caption className="mb-2 text-start text-[0.7rem] font-bold uppercase tracking-[0.16em] text-champagne-800 rtl:tracking-normal">{group}</caption>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s.label.fr} className="border-b border-line">
                      <th scope="row" className="w-1/2 py-3 pe-4 text-start font-normal text-ink-600">{s.label[locale]}</th>
                      <td className="py-3 font-medium text-forest">{s.value[locale]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        </section>
      </div>

      {reviews.length > 0 && (
        <section className="container-x pb-20" aria-labelledby="reviews-title">
          <h2 id="reviews-title" className="text-title font-medium text-forest">{locale === "ar" ? "آراء العملاء" : "Avis clients"}</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {reviews.map((r, i) => (
              <li key={i} className="border border-line p-6">
                <p className="text-champagne-800" aria-label={`${r.rating}/5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                <p className="mt-3 text-[0.95rem] text-ink-600">{r.text}</p>
                <p className="mt-4 text-xs font-semibold text-forest">{r.author}{r.verified ? ` · ${locale === "ar" ? "شراء مؤكد" : "Achat vérifié"}` : ""}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.faq.length > 0 && (
        <section className="border-t border-line bg-ivory-200 py-20" aria-labelledby="faq-title">
          <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <h2 id="faq-title" className="text-title font-medium text-forest">{dict.product.faq}</h2>
            <div className="divide-y divide-line border-y border-line">
              {p.faq.map((f) => (
                <details key={f.q.fr} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[1rem] font-medium text-forest">
                    {f.q[locale]}
                    <span className="text-xl font-light transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-600">{f.a[locale]}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-x py-20" aria-labelledby="related-title">
          <h2 id="related-title" className="mb-10 text-title font-medium text-forest">{dict.product.related}</h2>
          <ProductGrid products={related} brands={boot.brands} whatsapp={boot.settings.whatsapp} listName="related" rail />
        </section>
      )}
      <RecentlyViewed exclude={p.slug} />
    </>
  );
}
