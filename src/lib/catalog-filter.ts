import { genuineDiscount } from "./money";
import type { AttributeKey, Product } from "./types";

export type Params = Record<string, string | string[] | undefined>;
export type SortKey = "relevance" | "price-asc" | "price-desc" | "new" | "name";
export const PAGE_SIZE = 24;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => one(v).split(",").map((s) => s.trim()).filter(Boolean);

export function parseFilters(sp: Params) {
  const attrs: Partial<Record<AttributeKey, string[]>> = {};
  for (const [k, v] of Object.entries(sp)) if (k.startsWith("a_")) attrs[k.slice(2) as AttributeKey] = list(v);
  const num = (s: string) => (s && /^\d+$/.test(s) ? Number(s) : null);
  return {
    brands: list(sp.brand),
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    inStock: one(sp.stock) === "1",
    onSale: one(sp.sale) === "1",
    collection: one(sp.collection) || null,
    attrs,
    sort: (["relevance", "price-asc", "price-desc", "new", "name"].includes(one(sp.sort)) ? one(sp.sort) : "relevance") as SortKey,
    view: one(sp.view) === "list" ? ("list" as const) : ("grid" as const),
    page: Math.max(1, Number(one(sp.page)) || 1),
  };
}

export type Filters = ReturnType<typeof parseFilters>;

export function applyFilters(products: Product[], f: Filters, locale: "fr" | "ar", keepOrder = false) {
  let out = products.filter((p) => {
    if (f.brands.length && !f.brands.includes(p.brand)) return false;
    if (f.min !== null && p.price < f.min) return false;
    if (f.max !== null && p.price > f.max) return false;
    if (f.inStock && p.stock <= 0) return false;
    if (f.onSale && !genuineDiscount(p.price, p.compareAtPrice)) return false;
    if (f.collection && !p.collections?.includes(f.collection)) return false;
    for (const [k, vals] of Object.entries(f.attrs)) {
      if (!vals?.length) continue;
      const v = p.attributes[k as AttributeKey];
      if (v === undefined || !vals.includes(String(v))) return false;
    }
    return true;
  });
  const by: Record<SortKey, ((a: Product, b: Product) => number) | null> = {
    relevance: keepOrder ? null : (a, b) => Number(b.featured ?? 0) + Number(b.bestSeller ?? 0) - (Number(a.featured ?? 0) + Number(a.bestSeller ?? 0)) || (b.stock > 0 ? 1 : 0) - (a.stock > 0 ? 1 : 0),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    new: (a, b) => Number(b.isNew ?? 0) - Number(a.isNew ?? 0) || b.updatedAt - a.updatedAt,
    name: (a, b) => a.name[locale].localeCompare(b.name[locale], locale),
  };
  const cmp = by[f.sort];
  if (cmp) out = [...out].sort(cmp);
  return out;
}

/** Facet options computed from the unfiltered set (category-specific attributes only). */
export function facets(products: Product[], attributeKeys: AttributeKey[]) {
  const brands = new Map<string, number>();
  const attrs: Partial<Record<AttributeKey, { value: string; count: number }[]>> = {};
  for (const p of products) brands.set(p.brand, (brands.get(p.brand) ?? 0) + 1);
  for (const k of attributeKeys) {
    const m = new Map<string, number>();
    for (const p of products) {
      const v = p.attributes[k];
      if (v !== undefined) m.set(String(v), (m.get(String(v)) ?? 0) + 1);
    }
    if (m.size > 1)
      attrs[k] = [...m.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => (isNaN(Number(a.value)) ? a.value.localeCompare(b.value) : Number(a.value) - Number(b.value)));
  }
  const prices = products.map((p) => p.price);
  return { brands: [...brands.entries()].map(([slug, count]) => ({ slug, count })), attrs, priceMin: Math.min(...prices, 0), priceMax: Math.max(...prices, 0) };
}

export const hasActiveFilters = (f: Filters) => Boolean(f.brands.length || f.min !== null || f.max !== null || f.inStock || f.onSale || Object.values(f.attrs).some((v) => v?.length));
