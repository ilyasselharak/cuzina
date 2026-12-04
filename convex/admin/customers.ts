import { v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";

export const list = query({
  args: { q: v.optional(v.string()) },
  handler: async (ctx, { q }) => {
    await requirePermission(ctx, "customers");
    const rows = await ctx.db.query("customers").withIndex("by_last_order").order("desc").take(1000);
    const needle = q?.trim().toLowerCase();
    return rows.filter((c) => !needle || [c.name, c.phone, c.city].some((f) => f.toLowerCase().includes(needle)));
  },
});

export const get = query({
  args: { id: v.id("customers") },
  handler: async (ctx, { id }) => {
    await requirePermission(ctx, "customers");
    const c = await ctx.db.get(id);
    if (!c) return null;
    const orders = await ctx.db.query("orders").withIndex("by_customer", (q) => q.eq("customerId", id)).order("desc").take(100);
    return { ...c, orders: orders.map((o) => ({ id: o._id, number: o.number, status: o.status, total: o.total, createdAt: o.createdAt })) };
  },
});

export const setNote = mutation({
  args: { id: v.id("customers"), note: v.string() },
  handler: async (ctx, { id, note }) => {
    const viewer = await requirePermission(ctx, "customers");
    await ctx.db.patch(id, { note: note.slice(0, 1000) });
    await audit(ctx, viewer, "customer.note", "customer", id);
  },
});
