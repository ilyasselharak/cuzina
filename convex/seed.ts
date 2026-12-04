import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { refreshCard, writeProductChildren } from "./lib/products";
import * as demo from "../src/data/demo-catalog";

/**
 * Seeds the CUZINA deployment with the clearly-labelled demo catalogue.
 *   npx convex run seed:run            (no-op when products already exist)
 *   npx convex run seed:run '{"force":true}'   (wipes catalogue tables first; never orders)
 */
export const run = internalMutation({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, { force }) => {
    const existing = await ctx.db.query("products").first();
    if (existing && !force) return "skipped: catalogue already present";
    if (force) {
      const tables = [
        "products", "productTranslations", "productImages", "productVideos", "models3d", "productHotspots", "productSpecs",
        "productVariants", "productFaqs", "inventory", "categories", "brands", "deliveryZones", "collections", "homeSections", "posts",
      ] as const;
      for (const t of tables) for (const row of await ctx.db.query(t).collect()) await ctx.db.delete(row._id);
    }
    for (const c of demo.categories) await ctx.db.insert("categories", { ...c, filters: c.filters, active: true });
    for (const b of demo.brands) await ctx.db.insert("brands", { ...b, active: true });
    for (const [order, z] of demo.deliveryZones.entries())
      await ctx.db.insert("deliveryZones", { zoneId: z.id, city: z.city, fee: z.fee, freeFrom: z.freeFrom ?? null, days: z.days, cod: z.cod, active: z.active, order });
    for (const [order, c] of demo.collections.entries()) await ctx.db.insert("collections", { ...c, active: true, order });
    for (const s of demo.homeSections)
      await ctx.db.insert("homeSections", { ...s, items: s.key === "kitchen" ? Object.entries(demo.kitchenSlots).map(([k, slug]) => `${k}:${slug}`) : undefined });
    for (const p of demo.posts) await ctx.db.insert("posts", { ...p, updatedAt: Date.now() });
    if (!(await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).first()))
      await ctx.db.insert("settings", { key: "site", value: demo.settings, updatedAt: Date.now() });
    if (!(await ctx.db.query("coupons").withIndex("by_code", (q) => q.eq("code", "DEMO5")).first()))
      await ctx.db.insert("coupons", { code: "DEMO5", type: "percent", value: 5, minSubtotal: 1000, uses: 0, active: true, label: "Code de démonstration −5 %" });

    for (const p of demo.products) {
      const id = await ctx.db.insert("products", {
        slug: p.slug,
        sku: p.sku,
        modelRef: p.modelRef,
        brand: p.brand,
        category: p.category,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        status: p.status,
        isNew: p.isNew,
        bestSeller: p.bestSeller,
        featured: p.featured,
        collections: p.collections ?? [],
        attributes: p.attributes as Record<string, number | string>,
        dimensions: p.dimensions,
        warrantyMonths: p.warrantyMonths,
        spin: p.spin ?? null,
        demo: true,
        searchText: "",
        updatedAt: p.updatedAt,
      });
      await writeProductChildren(ctx, id, p);
      await refreshCard(ctx, id);
    }
    return `seeded ${demo.products.length} demo products`;
  },
});

/** Grants a staff role to an existing account:  npx convex run seed:promote '{"email":"you@x.ma","role":"admin"}' */
export const promote = internalMutation({
  args: { email: v.string(), role: v.union(v.literal("admin"), v.literal("manager"), v.literal("editor"), v.literal("customer")) },
  handler: async (ctx, { email, role }) => {
    const user = await ctx.runQuery(components.betterAuth.users.getByEmail, { email });
    if (!user) throw new ConvexError("Aucun compte avec cet e-mail : créez-le d'abord via /connexion.");
    await ctx.runMutation(components.betterAuth.users.setRole, { id: user.id, role });
    await ctx.db.insert("auditLogs", { at: Date.now(), actorId: "cli", actorEmail: "cli", action: "role.set", entity: "user", entityId: user.id, details: role });
    return `${email} → ${role}`;
  },
});
