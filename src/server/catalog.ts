import "server-only";
import { fetchQuery } from "convex/nextjs";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "../../convex/_generated/api";
import * as demo from "@/data/demo-catalog";
import { normalize, type SearchDoc } from "@/lib/search";
import type { BlogPost, Brand, Category, Collection, DeliveryZone, HomeSection, Product, SiteSettings } from "@/lib/types";
import { convexUrl } from "./convex";

/**
 * Storefront data access. Reads the CUZINA Convex deployment through Next's cache
 * (tag "catalog", refreshed every 5 minutes and on every admin save). Without a configured
 * deployment it serves the bundled demo catalogue so the site still renders.
 */

export type Bootstrap = {
  categories: Category[];
  brands: Brand[];
  deliveryZones: DeliveryZone[];
  collections: Collection[];
  homeSections: (HomeSection & { items: string[] })[];
  settings: SiteSettings;
};

function life() {
  cacheTag("catalog");
  cacheLife({ stale: 60, revalidate: 300, expire: 86_400 });
}

async function convex<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!convexUrl) return fallback();
  try {
    return await fn();
  } catch (err) {
    console.error("[catalog] Convex read failed, serving demo data:", err instanceof Error ? err.message : err);
    return fallback();
  }
}

export async function getBootstrap(): Promise<Bootstrap> {
  "use cache";
  life();
  return convex(
    async () => (await fetchQuery(api.catalog.bootstrap, {}, { url: convexUrl })) as unknown as Bootstrap,
    () => ({
      categories: demo.categories,
      brands: demo.brands,
      deliveryZones: demo.deliveryZones,
      collections: demo.collections,
      homeSections: demo.homeSections.map((s) => ({ ...s, items: s.key === "kitchen" ? Object.entries(demo.kitchenSlots).map(([k, v]) => `${k}:${v}`) : [] })),
      settings: demo.settings,
    }),
  );
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  life();
  return convex(async () => (await fetchQuery(api.catalog.products, {}, { url: convexUrl })) as Product[], () => demo.products);
}

export type Review = { author: string; rating: number; text: string; locale: string; verified: boolean; createdAt: number };

export async function getProduct(slug: string): Promise<{ product: Product; reviews: Review[] } | null> {
  "use cache";
  life();
  return convex(
    async () => (await fetchQuery(api.catalog.product, { slug }, { url: convexUrl })) as { product: Product; reviews: Review[] } | null,
    () => {
      const product = demo.products.find((p) => p.slug === slug);
      return product ? { product, reviews: [] } : null;
    },
  );
}

export async function getSearchIndex(): Promise<SearchDoc[]> {
  "use cache";
  life();
  return convex(
    async () => fetchQuery(api.catalog.searchIndex, {}, { url: convexUrl }) as Promise<SearchDoc[]>,
    () => {
      const cats = new Map(demo.categories.map((c) => [c.slug, c]));
      const brands = new Map(demo.brands.map((b) => [b.slug, b]));
      return demo.products.map((p) => {
        const c = cats.get(p.category)!;
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          category: p.category,
          price: p.price,
          image: p.images[0]?.src ?? "",
          sku: p.sku,
          inStock: p.stock > 0,
          text: normalize([p.name.fr, p.name.ar, brands.get(p.brand)?.name, p.sku, p.modelRef, c.name.fr, c.name.ar, ...c.synonyms].join(" ")),
        };
      });
    },
  );
}

export async function getPosts(): Promise<BlogPost[]> {
  "use cache";
  life();
  return convex(async () => (await fetchQuery(api.catalog.posts, {}, { url: convexUrl })) as BlogPost[], () => demo.posts);
}

export type SeoOverride = { path: string; title?: { fr: string; ar: string }; description?: { fr: string; ar: string }; noindex: boolean };

export async function getSeoOverrides(): Promise<SeoOverride[]> {
  "use cache";
  life();
  return convex(async () => (await fetchQuery(api.catalog.seoOverrides, {}, { url: convexUrl })) as SeoOverride[], () => []);
}

// Derived helpers ------------------------------------------------------------------------------

export async function getCategory(slug: string) {
  const { categories } = await getBootstrap();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getBrand(slug: string) {
  const { brands } = await getBootstrap();
  return brands.find((b) => b.slug === slug) ?? null;
}

export async function getProductsBySlugs(slugs: string[]) {
  const all = await getProducts();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is Product => Boolean(p));
}
