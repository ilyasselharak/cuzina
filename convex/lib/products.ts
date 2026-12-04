import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { normalize } from "../../src/lib/search";
import type { CategorySlug, Model3D, Product } from "../../src/lib/types";

type Ctx = QueryCtx | MutationCtx;

/** Builds the normalised search text from names, brand, SKU and the category's synonyms. */
export async function buildSearchText(ctx: Ctx, p: { brand: string; category: string; sku: string; modelRef: string }, names: { fr: string; ar: string }) {
  const cat = await ctx.db
    .query("categories")
    .withIndex("by_slug", (q) => q.eq("slug", p.category))
    .first();
  const brand = await ctx.db
    .query("brands")
    .withIndex("by_slug", (q) => q.eq("slug", p.brand))
    .first();
  return normalize(
    [names.fr, names.ar, brand?.name ?? p.brand, p.sku, p.modelRef, cat?.name.fr ?? "", cat?.name.ar ?? "", ...(cat?.synonyms ?? [])].join(" "),
  );
}

/** Recomputes the denormalised card snapshot used by listings (one read per product). */
export async function refreshCard(ctx: MutationCtx, productId: Id<"products">) {
  const p = await ctx.db.get(productId);
  if (!p) return;
  const [fr, ar] = await Promise.all([
    ctx.db.query("productTranslations").withIndex("by_product_locale", (q) => q.eq("productId", productId).eq("locale", "fr")).first(),
    ctx.db.query("productTranslations").withIndex("by_product_locale", (q) => q.eq("productId", productId).eq("locale", "ar")).first(),
  ]);
  const images = await ctx.db.query("productImages").withIndex("by_product", (q) => q.eq("productId", productId)).take(2);
  const inv = await ctx.db.query("inventory").withIndex("by_product", (q) => q.eq("productId", productId)).collect();
  const variants = await ctx.db.query("productVariants").withIndex("by_product", (q) => q.eq("productId", productId)).collect();
  const model = await ctx.db.query("models3d").withIndex("by_product", (q) => q.eq("productId", productId)).first();
  const names = { fr: fr?.name ?? p.slug, ar: ar?.name ?? fr?.name ?? p.slug };
  await ctx.db.patch(productId, {
    card: {
      name: names,
      short: { fr: fr?.short ?? "", ar: ar?.short ?? fr?.short ?? "" },
      images: images.map((i) => ({ src: i.src, alt: i.alt, width: i.width, height: i.height })),
      stock: inv.reduce((n, i) => n + i.stock, 0),
      finishes: variants.map((v) => v.finish),
      hasModel: Boolean(model?.model.verified),
    },
    searchText: await buildSearchText(ctx, p, names),
  });
}

/** Lightweight product for cards and lists. */
export function toCard(p: Doc<"products">): Product {
  const c = p.card ?? { name: { fr: p.slug, ar: p.slug }, short: { fr: "", ar: "" }, images: [], stock: 0, finishes: [], hasModel: false };
  return {
    id: p._id,
    slug: p.slug,
    sku: p.sku,
    modelRef: p.modelRef,
    brand: p.brand,
    category: p.category as CategorySlug,
    name: c.name,
    short: c.short,
    description: { fr: "", ar: "" },
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    stock: c.stock,
    status: p.status,
    isNew: p.isNew,
    bestSeller: p.bestSeller,
    featured: p.featured,
    collections: p.collections,
    attributes: p.attributes,
    dimensions: p.dimensions,
    warrantyMonths: p.warrantyMonths,
    specs: [],
    variants: [],
    images: c.images.map((i) => ({ ...i, kind: "studio" as const })),
    hotspots: [],
    faq: [],
    model3d: c.hasModel ? ({ type: "procedural", preset: "fridge-single", finish: "inox", verified: true, animatedParts: [] } as Model3D) : null,
    demo: p.demo,
    updatedAt: p.updatedAt,
  };
}

/** Full product for the product page (all normalised tables). */
export async function toFull(ctx: Ctx, p: Doc<"products">): Promise<Product> {
  const id = p._id;
  const [tr, images, video, model, hotspots, specs, variants, faqs, inv] = await Promise.all([
    ctx.db.query("productTranslations").withIndex("by_product_locale", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("productImages").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("productVideos").withIndex("by_product", (q) => q.eq("productId", id)).first(),
    ctx.db.query("models3d").withIndex("by_product", (q) => q.eq("productId", id)).first(),
    ctx.db.query("productHotspots").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("productSpecs").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("productVariants").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("productFaqs").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
    ctx.db.query("inventory").withIndex("by_product", (q) => q.eq("productId", id)).collect(),
  ]);
  const fr = tr.find((t) => t.locale === "fr");
  const ar = tr.find((t) => t.locale === "ar");
  const stockBySku = new Map(inv.map((i) => [i.sku, i.stock]));
  const L = (a?: string, b?: string) => ({ fr: a ?? "", ar: b || a || "" });
  return {
    ...toCard(p),
    name: L(fr?.name, ar?.name),
    short: L(fr?.short, ar?.short),
    description: L(fr?.description, ar?.description),
    stock: inv.reduce((n, i) => n + i.stock, 0),
    specs: specs.map((s) => ({ group: s.group, label: s.label, value: s.value })),
    variants: variants.map((v) => ({ sku: v.sku, finish: v.finish as Product["variants"][number]["finish"], label: v.label, priceDelta: v.priceDelta, stock: stockBySku.get(v.sku) ?? 0 })),
    images: images.map((i) => ({ src: i.src, alt: i.alt, kind: i.kind, width: i.width, height: i.height })),
    video: video ? { src: video.src, poster: video.poster, title: video.title } : null,
    spin: p.spin ?? null,
    model3d: (model?.model as Model3D | undefined) ?? null,
    hotspots: hotspots.map((h) => ({ id: h.key, position: h.position as [number, number, number], imagePos: h.imagePos as [number, number], title: h.title, text: h.text })),
    faq: faqs.map((f) => ({ q: f.q, a: f.a })),
    seo: {
      title: fr?.seoTitle || ar?.seoTitle ? L(fr?.seoTitle, ar?.seoTitle) : undefined,
      description: fr?.metaDescription || ar?.metaDescription ? L(fr?.metaDescription, ar?.metaDescription) : undefined,
      canonical: p.canonical ?? null,
    },
  };
}

/** Replaces all child rows of a product from a full Product payload (admin save, seed, import). */
export async function writeProductChildren(ctx: MutationCtx, productId: Id<"products">, p: Product) {
  const tables = ["productTranslations", "productImages", "productVideos", "models3d", "productHotspots", "productSpecs", "productVariants", "productFaqs"] as const;
  for (const table of tables) {
    const rows =
      table === "productTranslations"
        ? await ctx.db.query(table).withIndex("by_product_locale", (q) => q.eq("productId", productId)).collect()
        : await ctx.db.query(table).withIndex("by_product", (q) => q.eq("productId", productId)).collect();
    for (const r of rows) await ctx.db.delete(r._id);
  }
  for (const locale of ["fr", "ar"] as const) {
    await ctx.db.insert("productTranslations", {
      productId,
      locale,
      name: p.name[locale],
      short: p.short[locale],
      description: p.description[locale],
      seoTitle: p.seo?.title?.[locale] || undefined,
      metaDescription: p.seo?.description?.[locale] || undefined,
    });
  }
  for (const [order, img] of p.images.entries()) await ctx.db.insert("productImages", { productId, src: img.src, kind: img.kind, alt: img.alt, width: img.width, height: img.height, order });
  if (p.video) await ctx.db.insert("productVideos", { productId, ...p.video });
  if (p.model3d) await ctx.db.insert("models3d", { productId, model: p.model3d });
  for (const [order, h] of p.hotspots.entries())
    await ctx.db.insert("productHotspots", { productId, key: h.id, position: h.position, imagePos: h.imagePos, title: h.title, text: h.text, order });
  for (const [order, s] of p.specs.entries()) await ctx.db.insert("productSpecs", { productId, ...s, order });
  for (const [order, v] of p.variants.entries())
    await ctx.db.insert("productVariants", { productId, sku: v.sku, finish: v.finish, label: v.label, priceDelta: v.priceDelta, order });
  for (const [order, f] of p.faq.entries()) await ctx.db.insert("productFaqs", { productId, q: f.q, a: f.a, order });

  // Inventory: keep existing stock rows for known SKUs, create the missing ones.
  const existing = await ctx.db.query("inventory").withIndex("by_product", (q) => q.eq("productId", productId)).collect();
  const skus = p.variants.length ? p.variants : [{ sku: p.sku, stock: p.stock }];
  for (const v of skus) {
    const row = existing.find((e) => e.sku === v.sku);
    if (row) await ctx.db.patch(row._id, { stock: Math.max(0, v.stock), updatedAt: Date.now() });
    else await ctx.db.insert("inventory", { productId, sku: v.sku, stock: Math.max(0, v.stock), lowStockThreshold: 3, updatedAt: Date.now() });
  }
  for (const e of existing) if (!skus.some((v) => v.sku === e.sku)) await ctx.db.delete(e._id);
}
