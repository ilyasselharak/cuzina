import { v } from "convex/values";
import { query } from "./_generated/server";
import { toCard, toFull } from "./lib/products";
import { getSettings } from "./lib/settings";
import type { SearchDoc } from "../src/lib/search";
import type { CategorySlug } from "../src/lib/types";

/** Everything the layout needs in one round trip. */
export const bootstrap = query({
  args: {},
  handler: async (ctx) => {
    const [categories, brands, zones, collections, sections, settings] = await Promise.all([
      ctx.db.query("categories").collect(),
      ctx.db.query("brands").collect(),
      ctx.db.query("deliveryZones").collect(),
      ctx.db.query("collections").collect(),
      ctx.db.query("homeSections").collect(),
      getSettings(ctx),
    ]);
    return {
      categories: categories
        .filter((c) => c.active)
        .sort((a, b) => a.order - b.order)
        .map(({ _id, _creationTime, active, ...c }) => c),
      brands: brands.filter((b) => b.active).map(({ _id, _creationTime, active, ...b }) => b),
      deliveryZones: zones
        .filter((z) => z.active)
        .sort((a, b) => a.order - b.order)
        .map((z) => ({ id: z.zoneId, city: z.city, fee: z.fee, freeFrom: z.freeFrom ?? null, days: z.days, cod: z.cod, active: z.active })),
      collections: collections
        .filter((c) => c.active)
        .sort((a, b) => a.order - b.order)
        .map((c) => ({ slug: c.slug, title: c.title, text: c.text, image: c.image, season: c.season as "ete" })),
      homeSections: sections
        .sort((a, b) => a.order - b.order)
        .map((s) => ({ key: s.key, enabled: s.enabled, order: s.order, title: s.title, subtitle: s.subtitle, items: s.items ?? [] })),
      settings,
    };
  },
});

/** All active products as lightweight cards (filtering happens on the Next server). */
export const products = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("products")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
    return rows.map(toCard);
  },
});

export const product = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const p = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!p || p.status !== "active") return null;
    const full = await toFull(ctx, p);
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_product_status", (q) => q.eq("productId", p._id).eq("status", "approved"))
      .take(50);
    return {
      product: full,
      reviews: reviews.map((r) => ({ author: r.author, rating: r.rating, text: r.text, locale: r.locale, verified: Boolean(r.orderId), createdAt: r.createdAt })),
    };
  },
});

export const searchIndex = query({
  args: {},
  handler: async (ctx): Promise<SearchDoc[]> => {
    const rows = await ctx.db
      .query("products")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
    return rows.map((p) => ({
      id: p._id,
      slug: p.slug,
      name: p.card?.name ?? { fr: p.slug, ar: p.slug },
      brand: p.brand,
      category: p.category as CategorySlug,
      price: p.price,
      image: p.card?.images[0]?.src ?? "",
      sku: p.sku,
      inStock: (p.card?.stock ?? 0) > 0,
      text: p.searchText,
    }));
  },
});

export const posts = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("posts")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .order("desc")
      .collect();
    return rows.map(({ _id, _creationTime, updatedAt, ...p }) => ({ ...p, category: p.category as CategorySlug | null }));
  },
});

export const seoOverrides = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("seoMeta").collect();
    return rows.map((r) => ({ path: r.path, title: r.title, description: r.description, noindex: r.noindex }));
  },
});

export const redirectMap = query({
  args: {},
  handler: async (ctx) => (await ctx.db.query("redirects").collect()).map((r) => ({ from: r.from, to: r.to, statusCode: r.statusCode })),
});

