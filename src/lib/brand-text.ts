import type { Locale } from "./i18n/config";
import type { Brand, Category, Product } from "./types";

/** A brand page with a single product repeats that product page: it stays visible but is not indexed. */
export const BRAND_INDEX_MIN = 2;

const nf = (n: number) => n.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");

/** Brand text: the one written in Admin, otherwise the facts of its live products. */
export function brandDescription(brand: Brand, products: Product[], categories: Category[], locale: Locale): string {
  const own = brand.description[locale].trim();
  const mine = products.filter((p) => p.brand === brand.slug);
  if (own || !mine.length) return own;
  const names = categories.filter((c) => mine.some((p) => p.category === c.slug)).map((c) => c.name[locale]);
  const shown = names.slice(0, 4).map((n) => (locale === "fr" ? n.charAt(0).toLowerCase() + n.slice(1) : n)).join(locale === "fr" ? ", " : "، ");
  const prices = mine.map((p) => p.price);
  const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  if (locale === "fr") {
    const count = mine.length > 1 ? `${mine.length} appareils ${brand.name}` : `Un appareil ${brand.name}`;
    return `${count} chez CUZINA : ${shown}. Prix ${lo === hi ? `: ${nf(lo)} DH` : `de ${nf(lo)} à ${nf(hi)} DH`}. Livraison au Maroc et paiement à la livraison.`.replace("Prix :", "Prix :");
  }
  const count = mine.length === 1 ? `جهاز واحد من ${brand.name}` : mine.length === 2 ? `جهازان من ${brand.name}` : mine.length <= 10 ? `${mine.length} أجهزة ${brand.name}` : `${mine.length} جهازاً من ${brand.name}`;
  return `${count} في كوزينا: ${shown}. ${lo === hi ? `الثمن ${nf(lo)} درهم` : `الأثمنة من ${nf(lo)} إلى ${nf(hi)} درهم`}. التوصيل في المغرب والدفع عند الاستلام.`;
}

/** Brands with live products first, the widest range on top. */
export function rankBrands<T extends Pick<Brand, "slug" | "name">>(brands: T[], products: Pick<Product, "brand">[]): T[] {
  const n = new Map<string, number>();
  for (const p of products) n.set(p.brand, (n.get(p.brand) ?? 0) + 1);
  return brands.filter((b) => n.has(b.slug)).sort((a, b) => n.get(b.slug)! - n.get(a.slug)! || a.name.localeCompare(b.name));
}
