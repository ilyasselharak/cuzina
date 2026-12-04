import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { audit, requirePermission } from "../lib/auth";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "promotions");
    return ctx.db.query("coupons").collect();
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("coupons")),
    code: v.string(),
    type: v.union(v.literal("percent"), v.literal("fixed")),
    value: v.number(),
    minSubtotal: v.number(),
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    maxUses: v.optional(v.number()),
    active: v.boolean(),
    label: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...c }) => {
    const viewer = await requirePermission(ctx, "promotions");
    const code = c.code.trim().toUpperCase();
    if (!/^[A-Z0-9-]{3,24}$/.test(code)) throw new ConvexError("Code : 3 à 24 caractères A-Z, 0-9, tiret");
    if (c.value <= 0 || (c.type === "percent" && c.value > 90)) throw new ConvexError("Valeur invalide");
    if (c.startsAt && c.endsAt && c.endsAt <= c.startsAt) throw new ConvexError("Dates invalides");
    const owner = await ctx.db.query("coupons").withIndex("by_code", (q) => q.eq("code", code)).first();
    if (owner && owner._id !== id) throw new ConvexError("Code déjà utilisé");
    if (id) await ctx.db.patch(id, { ...c, code });
    else id = await ctx.db.insert("coupons", { ...c, code, uses: 0 });
    await audit(ctx, viewer, "coupon.save", "coupon", code, c);
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("coupons") },
  handler: async (ctx, { id }) => {
    const viewer = await requirePermission(ctx, "promotions");
    const c = await ctx.db.get(id);
    await ctx.db.delete(id);
    await audit(ctx, viewer, "coupon.delete", "coupon", c?.code);
  },
});
