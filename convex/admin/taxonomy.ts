import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { vL10n } from "../lib/validators";
import { audit, requirePermission } from "../lib/auth";

const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categories = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "catalog");
    const rows = await ctx.db.query("categories").collect();
    const products = await ctx.db.query("products").collect();
    return rows
      .sort((a, b) => a.order - b.order)
      .map((c) => ({ ...c, productCount: products.filter((p) => p.category === c.slug && p.status === "active").length }));
  },
});

export const saveCategory = mutation({
  args: {
    id: v.optional(v.id("categories")),
    slug: v.string(),
    name: vL10n,
    tagline: vL10n,
    description: vL10n,
    guide: v.optional(vL10n),
    synonyms: v.array(v.string()),
    image: v.string(),
    filters: v.array(v.string()),
    order: v.number(),
    active: v.boolean(),
  },
  handler: async (ctx, { id, ...c }) => {
    const viewer = await requirePermission(ctx, "catalog");
    if (!slugRe.test(c.slug)) throw new ConvexError("Slug invalide");
    if (c.name.fr.trim().length < 2) throw new ConvexError("Nom requis");
    const owner = await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", c.slug)).first();
    if (owner && owner._id !== id) throw new ConvexError("Slug déjà utilisé");
    const data = { ...c, synonyms: c.synonyms.map((s) => s.trim()).filter(Boolean).slice(0, 60) };
    if (id) await ctx.db.patch(id, data);
    else id = await ctx.db.insert("categories", data);
    await audit(ctx, viewer, "category.save", "category", c.slug);
    return id;
  },
});

export const brands = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "catalog");
    const rows = await ctx.db.query("brands").collect();
    const products = await ctx.db.query("products").collect();
    return rows.map((b) => ({ ...b, productCount: products.filter((p) => p.brand === b.slug && p.status === "active").length }));
  },
});

export const saveBrand = mutation({
  args: { id: v.optional(v.id("brands")), slug: v.string(), name: v.string(), origin: vL10n, description: vL10n, logo: v.optional(v.string()), active: v.boolean() },
  handler: async (ctx, { id, ...b }) => {
    const viewer = await requirePermission(ctx, "catalog");
    if (!slugRe.test(b.slug)) throw new ConvexError("Slug invalide");
    if (b.name.trim().length < 1) throw new ConvexError("Nom requis");
    const owner = await ctx.db.query("brands").withIndex("by_slug", (q) => q.eq("slug", b.slug)).first();
    if (owner && owner._id !== id) throw new ConvexError("Slug déjà utilisé");
    if (id) await ctx.db.patch(id, b);
    else id = await ctx.db.insert("brands", { ...b, demo: false });
    await audit(ctx, viewer, "brand.save", "brand", b.slug);
    return id;
  },
});
