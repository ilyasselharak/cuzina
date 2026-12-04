import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";
import { refreshCard } from "../lib/products";

const vStatus = v.union(v.literal("pending"), v.literal("confirmed"), v.literal("shipped"), v.literal("delivered"), v.literal("cancelled"), v.literal("returned"));

export const list = query({
  args: { status: v.optional(vStatus), q: v.optional(v.string()) },
  handler: async (ctx, { status, q }) => {
    await requirePermission(ctx, "orders");
    const rows = status
      ? await ctx.db.query("orders").withIndex("by_status", (x) => x.eq("status", status)).order("desc").take(500)
      : await ctx.db.query("orders").withIndex("by_created").order("desc").take(500);
    const needle = q?.trim().toLowerCase();
    return rows
      .filter((o) => !needle || [o.number, o.customer.name, o.customer.phone, o.customer.city].some((f) => f.toLowerCase().includes(needle)))
      .map((o) => ({ id: o._id, number: o.number, status: o.status, total: o.total, createdAt: o.createdAt, customer: o.customer, items: o.items.reduce((n, i) => n + i.qty, 0), paymentMethod: o.paymentMethod }));
  },
});

export const get = query({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => {
    await requirePermission(ctx, "orders");
    const o = await ctx.db.get(id);
    if (!o) return null;
    const { token, ...safe } = o;
    return safe;
  },
});

const TRANSITIONS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export const setStatus = mutation({
  args: { id: v.id("orders"), status: vStatus, note: v.optional(v.string()) },
  handler: async (ctx, { id, status, note }) => {
    const viewer = await requirePermission(ctx, "orders");
    const o = await ctx.db.get(id);
    if (!o) throw new ConvexError("Commande introuvable");
    if (!TRANSITIONS[o.status].includes(status)) throw new ConvexError(`Transition ${o.status} → ${status} impossible`);
    // Cancelled or returned orders put their stock back.
    if (status === "cancelled" || status === "returned") {
      for (const item of o.items) {
        const inv = await ctx.db.query("inventory").withIndex("by_sku", (q) => q.eq("sku", item.sku)).first();
        if (inv) await ctx.db.patch(inv._id, { stock: inv.stock + item.qty, updatedAt: Date.now() });
      }
      for (const pid of new Set(o.items.map((i) => i.productId))) await refreshCard(ctx, pid);
    }
    await ctx.db.patch(id, { status, history: [...o.history, { status, at: Date.now(), by: viewer.email, note: note?.slice(0, 300) }] });
    await audit(ctx, viewer, "order.status", "order", o.number, { from: o.status, to: status });
  },
});
