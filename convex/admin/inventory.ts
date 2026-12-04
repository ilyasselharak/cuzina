import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";
import { refreshCard } from "../lib/products";

export const list = query({
  args: { lowOnly: v.optional(v.boolean()) },
  handler: async (ctx, { lowOnly }) => {
    await requirePermission(ctx, "inventory");
    const rows = await ctx.db.query("inventory").collect();
    const products = new Map((await ctx.db.query("products").collect()).map((p) => [p._id, p]));
    return rows
      .filter((r) => !lowOnly || r.stock <= r.lowStockThreshold)
      .map((r) => {
        const p = products.get(r.productId);
        return { id: r._id, sku: r.sku, stock: r.stock, threshold: r.lowStockThreshold, updatedAt: r.updatedAt, productId: r.productId, name: p?.card?.name.fr ?? "?", image: p?.card?.images[0]?.src ?? "", status: p?.status ?? "draft" };
      })
      .sort((a, b) => a.stock - b.stock);
  },
});

export const adjust = mutation({
  args: { id: v.id("inventory"), stock: v.optional(v.number()), delta: v.optional(v.number()), threshold: v.optional(v.number()), reason: v.optional(v.string()) },
  handler: async (ctx, { id, stock, delta, threshold, reason }) => {
    const viewer = await requirePermission(ctx, "inventory");
    const row = await ctx.db.get(id);
    if (!row) throw new ConvexError("Ligne introuvable");
    const next = stock ?? row.stock + (delta ?? 0);
    if (!Number.isInteger(next) || next < 0 || next > 100000) throw new ConvexError("Stock invalide");
    await ctx.db.patch(id, { stock: next, lowStockThreshold: threshold ?? row.lowStockThreshold, updatedAt: Date.now() });
    await refreshCard(ctx, row.productId);
    await audit(ctx, viewer, "inventory.adjust", "inventory", row.sku, { from: row.stock, to: next, reason });
  },
});
