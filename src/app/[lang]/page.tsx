import type { Metadata } from "next";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { InteractiveKitchen } from "@/components/home/interactive-kitchen";
import {
  BrandsSection,
  CategoryShowroom,
  CollectionsSection,
  GuidesSection,
  KitchenSection,
  NewsletterSection,
  OffersSection,
  ProductSection,
  ServicesSection,
  StorySection,
} from "@/components/home/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductRotation } from "@/components/three/product-rotation";
import { isLocale } from "@/lib/i18n/config";
import { rankBrands } from "@/lib/brand-text";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { parseKitchenItems, type KitchenSlotKey, type SceneProduct } from "@/lib/kitchen";
import { genuineDiscount } from "@/lib/money";
import { pageMetadata } from "@/server/metadata";
import { organizationLd, websiteLd } from "@/lib/structured-data";
import type { Product } from "@/lib/types";
import { getLocale } from "@/server/locale";
import { getBootstrap, getPosts, getProduct, getProducts } from "@/server/catalog";

/** Locale-specific shell (ar/fr are both prerendered at build): allowed to block on navigation. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/", title: dict.meta.homeTitle, description: dict.meta.homeDescription });
}

const toScene = (p: Product): SceneProduct => ({ slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.src ?? "", model3d: null, dimensions: p.dimensions ?? null });

export default async function HomePage() {
  const lang = await getLocale();
  const dict = getDictionary(lang);
  const [boot, products, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const counts = (key: "category" | "brand") => products.reduce<Record<string, number>>((m, p) => ((m[p[key]] = (m[p[key]] ?? 0) + 1), m), {});
  const base = { locale: lang, dict };
  const common = { brands: boot.brands, whatsapp: boot.settings.whatsapp };

  const kitchenItems = parseKitchenItems(boot.homeSections.find((s) => s.key === "kitchen")?.items ?? []);
  // Kitchen hotspots use real catalogue products; the 3D set renders procedural models only when verified.
  const slotEntries = await Promise.all(
    Object.entries(kitchenItems).map(async ([k, slug]) => {
      const full = slug ? await getProduct(slug) : null;
      const p = full?.product;
      // Only a verified model is drawn in 3D; the hotspot still links to the real product.
      return [k, p ? { ...toScene(p), model3d: p.model3d?.verified ? p.model3d : null } : null] as const;
    }),
  );
  const slots = Object.fromEntries(slotEntries) as Partial<Record<KitchenSlotKey, SceneProduct | null>>;

  const featured = products.filter((p) => p.featured).slice(0, 8);
  const best = products.filter((p) => p.bestSeller).slice(0, 8);
  const fresh = products.filter((p) => p.isNew).slice(0, 8);
  const offers = products.filter((p) => genuineDiscount(p.price, p.compareAtPrice)).slice(0, 8);
  const spinProduct = products.find((p) => p.slug === "nordvik-refrigerateur-multiportes-nf640-inox") ?? null;
  const spinFrames = Array.from({ length: 24 }, (_, i) => `/images/products/nordvik-refrigerateur-multiportes-nf640-inox/spin/${String(i).padStart(2, "0")}.webp`);

  const render: Record<string, React.ReactNode> = {
    hero: <CinematicHero key="hero" slots={slots} />,
    categories: <CategoryShowroom key="categories" {...base} categories={boot.categories} counts={counts("category")} />,
    featured: <ProductSection key="featured" {...base} {...common} eyebrow={dict.home.featured} title={dict.home.featuredTitle} products={featured} listName="featured" viewAll="/boutique" />,
    story: (
      <StorySection key="story" locale={lang} product={spinProduct}>
        <ProductRotation frames={spinFrames} alt={spinProduct?.name[lang] ?? ""} hint={lang === "ar" ? "اسحب للتدوير" : "Glissez pour tourner"} className="aspect-[3/4] w-full" autoplay />
      </StorySection>
    ),
    kitchen: (
      <KitchenSection key="kitchen" {...base}>
        <InteractiveKitchen slots={slots} />
      </KitchenSection>
    ),
    bestsellers: <ProductSection key="bestsellers" {...base} {...common} eyebrow={dict.home.bestSellers} title={dict.home.bestSellersTitle} products={best} listName="best_sellers" viewAll="/boutique?sort=relevance" tone="sand" />,
    collections: <CollectionsSection key="collections" {...base} collections={boot.collections} />,
    new: <ProductSection key="new" {...base} {...common} eyebrow={dict.home.newArrivals} title={dict.home.newArrivalsTitle} products={fresh} listName="new_arrivals" viewAll="/boutique?sort=new" />,
    brands: <BrandsSection key="brands" {...base} brands={rankBrands(boot.brands, products).slice(0, 12)} counts={counts("brand")} />,
    offers: <OffersSection key="offers" {...base} {...common} products={offers} />,
    guides: <GuidesSection key="guides" {...base} posts={posts} />,
    services: <ServicesSection key="services" {...base} whatsapp={boot.settings.whatsapp} />,
    newsletter: <NewsletterSection key="newsletter" {...base} />,
  };

  const order = boot.homeSections.length ? boot.homeSections.filter((s) => s.enabled).map((s) => s.key) : Object.keys(render);
  return (
    <>
      <JsonLd data={[organizationLd(boot.settings), websiteLd(lang)]} />
      {order.map((k) => render[k])}
    </>
  );
}
