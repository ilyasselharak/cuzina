import { v } from "convex/values";
import { query } from "../_generated/server";
import { requirePermission } from "../lib/auth";

const DAY = 86_400_000;

/** Sales dashboard and analytics: revenue, orders, average basket, top products, cities, low stock. */
export const stats = query({
  args: { days: v.optional(v.number()), now: v.number() },
  handler: async (ctx, { days = 30, now }) => {
    await requirePermission(ctx, "analytics");
    const since = now - days * DAY;
    const prevSince = since - days * DAY;
    const all = await ctx.db.query("orders").withIndex("by_created", (q) => q.gte("createdAt", prevSince)).collect();
    const current = all.filter((o) => o.createdAt >= since);
    const previous = all.filter((o) => o.createdAt < since);
    const counted = (list: typeof all) => list.filter((o) => o.status !== "cancelled" && o.status !== "returned");
    const revenue = (list: typeof all) => counted(list).reduce((n, o) => n + o.total, 0);

    const byDay = new Map<string, { revenue: number; orders: number }>();
    for (let i = days - 1; i >= 0; i--) byDay.set(new Date(now - i * DAY).toISOString().slice(0, 10), { revenue: 0, orders: 0 });
    for (const o of counted(current)) {
      const k = new Date(o.createdAt).toISOString().slice(0, 10);
      const d = byDay.get(k);
      if (d) {
        d.revenue += o.total;
        d.orders += 1;
      }
    }
    const products = new Map<string, { name: string; qty: number; revenue: number }>();
    const cities = new Map<string, number>();
    for (const o of counted(current)) {
      cities.set(o.customer.city, (cities.get(o.customer.city) ?? 0) + 1);
      for (const i of o.items) {
        const p = products.get(i.sku) ?? { name: i.name, qty: 0, revenue: 0 };
        p.qty += i.qty;
        p.revenue += i.qty * i.unitPrice;
        products.set(i.sku, p);
      }
    }
    const statusCounts: Record<string, number> = {};
    for (const o of current) statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
    const inv = await ctx.db.query("inventory").collect();
    const low = inv.filter((i) => i.stock <= i.lowStockThreshold).length;
    const pending = await ctx.db.query("orders").withIndex("by_status", (q) => q.eq("status", "pending")).collect();
    const curRevenue = revenue(current);
    const curCount = counted(current).length;
    return {
      revenue: curRevenue,
      revenuePrev: revenue(previous),
      orders: curCount,
      ordersPrev: counted(previous).length,
      averageBasket: curCount ? Math.round(curRevenue / curCount) : 0,
      pending: pending.length,
      lowStock: low,
      cancelRate: current.length ? Math.round(((statusCounts.cancelled ?? 0) / current.length) * 100) : 0,
      series: [...byDay.entries()].map(([date, d]) => ({ date, ...d })),
      topProducts: [...products.entries()].map(([sku, p]) => ({ sku, ...p })).sort((a, b) => b.revenue - a.revenue).slice(0, 8),
      cities: [...cities.entries()].map(([city, n]) => ({ city, orders: n })).sort((a, b) => b.orders - a.orders).slice(0, 8),
      statusCounts,
    };
  },
});
