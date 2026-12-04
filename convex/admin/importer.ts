import { ConvexError, v } from "convex/values";
import { mutation } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";
import { productInput } from "../lib/productSchema";
import { refreshCard, writeProductChildren } from "../lib/products";
import type { Product } from "../../src/lib/types";

/**
 * Catalogue import (CSV/JSON parsed in the browser, validated again here).
 * Upserts by SKU. `dryRun` validates everything and reports without writing.
 * Imported products are created as drafts unless the row says otherwise.
 */
export const importProducts = mutation({
  args: { rows: v.array(v.any()), dryRun: v.boolean() },
  handler: async (ctx, { rows, dryRun }) => {
    const viewer = await requirePermission(ctx, "import");
    if (rows.length > 200) throw new ConvexError("200 lignes maximum par lot");
    const report: { row: number; sku?: string; action: "create" | "update" | "error"; message?: string }[] = [];
    const cats = new Set((await ctx.db.query("categories").collect()).map((c) => c.slug));
    const brands = new Set((await ctx.db.query("brands").collect()).map((b) => b.slug));
    for (const [i, raw] of rows.entries()) {
      const parsed = productInput.safeParse({ status: "draft", specs: [], variants: [], images: [], hotspots: [], faq: [], collections: [], attributes: {}, ...raw });
      if (!parsed.success) {
        report.push({ row: i + 1, sku: raw?.sku, action: "error", message: parsed.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join(" · ") });
        continue;
      }
      const p = parsed.data;
      if (!cats.has(p.category)) {
        report.push({ row: i + 1, sku: p.sku, action: "error", message: `Catégorie inconnue: ${p.category}` });
        continue;
      }
      if (!brands.has(p.brand)) {
        report.push({ row: i + 1, sku: p.sku, action: "error", message: `Marque inconnue: ${p.brand}` });
        continue;
      }
      if (p.compareAtPrice != null && p.compareAtPrice <= p.price) {
        report.push({ row: i + 1, sku: p.sku, action: "error", message: "Ancien prix ≤ prix : remise non réelle" });
        continue;
      }
      // An imported 3D model is never trusted automatically: it must be verified in the editor.
      const model = p.model3d ? { ...p.model3d, verified: false } : null;
      const existing = await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", p.sku)).first();
      const slugOwner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
      if (slugOwner && slugOwner._id !== existing?._id) {
        report.push({ row: i + 1, sku: p.sku, action: "error", message: "Slug déjà utilisé" });
        continue;
      }
      report.push({ row: i + 1, sku: p.sku, action: existing ? "update" : "create" });
      if (dryRun) continue;
      const base = {
        slug: p.slug, sku: p.sku, modelRef: p.modelRef, brand: p.brand, category: p.category, price: p.price,
        compareAtPrice: p.compareAtPrice ?? null, status: p.status, isNew: p.isNew, bestSeller: p.bestSeller, featured: p.featured,
        collections: p.collections, attributes: p.attributes, dimensions: p.dimensions, warrantyMonths: p.warrantyMonths,
        spin: p.spin ?? null, canonical: p.seo?.canonical ?? null, updatedAt: Date.now(),
      };
      const id = existing ? existing._id : await ctx.db.insert("products", { ...base, demo: false, searchText: "" });
      if (existing) await ctx.db.patch(id, base);
      const full: Product = { ...p, id, demo: false, updatedAt: base.updatedAt, video: p.video ?? null, model3d: model as Product["model3d"], category: p.category as Product["category"] };
      await writeProductChildren(ctx, id, full);
      await refreshCard(ctx, id);
    }
    if (!dryRun) await audit(ctx, viewer, "catalog.import", "product", undefined, { rows: rows.length, ok: report.filter((r) => r.action !== "error").length });
    return report;
  },
});
