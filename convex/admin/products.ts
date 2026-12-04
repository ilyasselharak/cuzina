import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";
import { productInput } from "../lib/productSchema";
import { refreshCard, toCard, toFull, writeProductChildren } from "../lib/products";
import type { Product } from "../../src/lib/types";

export const list = query({
  args: { q: v.optional(v.string()), status: v.optional(v.string()), category: v.optional(v.string()) },
  handler: async (ctx, { q, status, category }) => {
    await requirePermission(ctx, "catalog");
    const rows = await ctx.db.query("products").collect();
    const needle = q?.trim().toLowerCase();
    return rows
      .filter((p) => (!status || p.status === status) && (!category || p.category === category))
      .filter((p) => !needle || [p.slug, p.sku, p.modelRef, p.card?.name.fr ?? "", p.card?.name.ar ?? ""].some((f) => f.toLowerCase().includes(needle)))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((p) => ({ ...toCard(p), status: p.status }));
  },
});

export const get = query({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    await requirePermission(ctx, "catalog");
    const pid = ctx.db.normalizeId("products", id);
    const p = pid ? await ctx.db.get(pid) : null;
    if (!p) return null;
    return toFull(ctx, p);
  },
});

export const save = mutation({
  args: { id: v.optional(v.string()), product: v.any() },
  handler: async (ctx, { id, product }) => {
    const viewer = await requirePermission(ctx, "catalog");
    const parsed = productInput.safeParse(product);
    if (!parsed.success) throw new ConvexError(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · "));
    const p = parsed.data;
    if (p.compareAtPrice != null && p.compareAtPrice <= p.price) throw new ConvexError("L'ancien prix doit être supérieur au prix actuel (remise réelle uniquement).");
    if (p.model3d && !p.dimensions) throw new ConvexError("Un modèle 3D exige des dimensions réelles.");

    const slugOwner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
    const skuOwner = await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", p.sku)).first();
    const existingId = id ? ctx.db.normalizeId("products", id) : null;
    if (slugOwner && slugOwner._id !== existingId) throw new ConvexError("Ce slug est déjà utilisé.");
    if (skuOwner && skuOwner._id !== existingId) throw new ConvexError("Ce SKU est déjà utilisé.");
    if (!(await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", p.category)).first())) throw new ConvexError("Catégorie inconnue");
    if (!(await ctx.db.query("brands").withIndex("by_slug", (q) => q.eq("slug", p.brand)).first())) throw new ConvexError("Marque inconnue");

    const base = {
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
      collections: p.collections,
      attributes: p.attributes,
      dimensions: p.dimensions,
      warrantyMonths: p.warrantyMonths,
      spin: p.spin ?? null,
      canonical: p.seo?.canonical ?? null,
      updatedAt: Date.now(),
    };
    let pid = existingId;
    if (pid) {
      const before = await ctx.db.get(pid);
      if (!before) throw new ConvexError("Produit introuvable");
      await ctx.db.patch(pid, base);
      await audit(ctx, viewer, before.price !== p.price ? "product.update.price" : "product.update", "product", pid, { sku: p.sku, price: [before.price, p.price] });
    } else {
      pid = await ctx.db.insert("products", { ...base, demo: false, searchText: "" });
      await audit(ctx, viewer, "product.create", "product", pid, { sku: p.sku });
    }
    const full: Product = { ...p, id: pid, demo: false, updatedAt: base.updatedAt, video: p.video ?? null, model3d: (p.model3d ?? null) as Product["model3d"], category: p.category as Product["category"] };
    await writeProductChildren(ctx, pid, full);
    await refreshCard(ctx, pid);
    return pid;
  },
});

export const setStatus = mutation({
  args: { id: v.id("products"), status: v.union(v.literal("active"), v.literal("draft"), v.literal("archived")) },
  handler: async (ctx, { id, status }) => {
    const viewer = await requirePermission(ctx, "catalog");
    await ctx.db.patch(id, { status, updatedAt: Date.now() });
    await audit(ctx, viewer, "product.status", "product", id, status);
  },
});

export const duplicate = mutation({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    const viewer = await requirePermission(ctx, "catalog");
    const src = await ctx.db.get(id);
    if (!src) throw new ConvexError("Produit introuvable");
    const full = await toFull(ctx, src);
    const suffix = Date.now().toString(36).slice(-4);
    const { _id, _creationTime, ...rest } = src;
    const newId = await ctx.db.insert("products", { ...rest, slug: `${src.slug}-copie-${suffix}`, sku: `${src.sku}-C${suffix}`, status: "draft", demo: false, updatedAt: Date.now() });
    await writeProductChildren(ctx, newId, { ...full, sku: `${src.sku}-C${suffix}`, variants: full.variants.map((vr) => ({ ...vr, sku: `${vr.sku}-C${suffix}`, stock: 0 })), stock: 0 });
    await refreshCard(ctx, newId);
    await audit(ctx, viewer, "product.duplicate", "product", newId, { from: id });
    return newId;
  },
});
