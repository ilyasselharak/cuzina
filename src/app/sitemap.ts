import type { MetadataRoute } from "next";
import { BRAND_INDEX_MIN } from "@/lib/brand-text";
import { withoutDemo } from "@/lib/demo";
import { localePath } from "@/lib/i18n/config";
import { genuineDiscount } from "@/lib/money";
import { absoluteUrl } from "@/lib/site";
import { getBootstrap, getPosts, getProducts } from "@/server/catalog";

/** Dynamic XML sitemap: every public URL in both languages with reciprocal hreflang. Demo products and brands are left out (they are noindex). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [boot, products, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const entry = (path: string, lastModified?: number, priority = 0.6, images?: string[]): MetadataRoute.Sitemap => {
    const languages = { "ar-MA": absoluteUrl(localePath("ar", path)), "fr-MA": absoluteUrl(localePath("fr", path)), "x-default": absoluteUrl(localePath("ar", path)) };
    return (["ar", "fr"] as const).map((l) => ({
      url: absoluteUrl(localePath(l, path)),
      lastModified: lastModified ? new Date(lastModified) : undefined,
      changeFrequency: "weekly" as const,
      priority,
      alternates: { languages },
      images: images?.map((i) => absoluteUrl(i)),
    }));
  };
  const real = withoutDemo(products);
  const latest = (list: { updatedAt: number }[]) => (list.length ? Math.max(...list.map((p) => p.updatedAt)) : undefined);
  const hasOffers = real.some((p) => genuineDiscount(p.price, p.compareAtPrice));
  const brands = withoutDemo(boot.brands).map((b) => ({ slug: b.slug, items: real.filter((p) => p.brand === b.slug) })).filter((b) => b.items.length >= BRAND_INDEX_MIN);
  return [
    ...entry("/", latest(real), 1),
    ...entry("/boutique", latest(real), 0.8),
    ...(hasOffers ? entry("/offres", undefined, 0.7) : []),
    ...entry("/cuisine", undefined, 0.5),
    ...entry("/marques", undefined, 0.5),
    ...entry("/guides", undefined, 0.6),
    ...entry("/livraison-garantie", undefined, 0.4),
    ...boot.categories.flatMap((c) => entry(`/categorie/${c.slug}`, latest(real.filter((p) => p.category === c.slug)), 0.8, [c.image])),
    ...brands.flatMap((b) => entry(`/marques/${b.slug}`, latest(b.items), 0.5)),
    ...real.flatMap((p) => entry(`/produit/${p.slug}`, p.updatedAt, 0.9, p.images.slice(0, 2).map((i) => i.src))),
    ...posts.flatMap((p) => entry(`/guides/${p.slug}`, p.publishedAt, 0.6, [p.cover])),
  ];
}
