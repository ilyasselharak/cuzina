import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { vL10n } from "../lib/validators";
import { audit, requirePermission } from "../lib/auth";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "delivery");
    return (await ctx.db.query("deliveryZones").collect()).sort((a, b) => a.order - b.order);
  },
});

export const save = mutation({
  args: {
    id: v.optional(v.id("deliveryZones")),
    zoneId: v.string(),
    city: vL10n,
    fee: v.number(),
    freeFrom: v.optional(v.union(v.number(), v.null())),
    days: vL10n,
    cod: v.boolean(),
    active: v.boolean(),
    order: v.number(),
  },
  handler: async (ctx, { id, ...z }) => {
    const viewer = await requirePermission(ctx, "delivery");
    if (!/^[a-z0-9-]{2,40}$/.test(z.zoneId)) throw new ConvexError("Identifiant invalide");
    if (z.fee < 0 || z.fee > 5000) throw new ConvexError("Frais invalides");
    const owner = await ctx.db.query("deliveryZones").withIndex("by_zone", (q) => q.eq("zoneId", z.zoneId)).first();
    if (owner && owner._id !== id) throw new ConvexError("Identifiant déjà utilisé");
    if (id) await ctx.db.patch(id, z);
    else id = await ctx.db.insert("deliveryZones", z);
    await audit(ctx, viewer, "delivery.save", "deliveryZone", z.zoneId, { fee: z.fee, cod: z.cod });
    return id;
  },
});
