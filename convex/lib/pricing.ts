import { ConvexError } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;
export type LineInput = { productId: string; sku: string; qty: number };

export type PricedLine = {
  product: Doc<"products">;
  sku: string;
  finish?: string;
  qty: number;
  unitPrice: number;
  stock: number;
};

/** Resolves cart lines against the database: active products, real variants, live prices. */
export async function priceLines(ctx: Ctx, lines: LineInput[]) {
  if (lines.length === 0 || lines.length > 30) throw new ConvexError("Panier invalide");
  const priced: PricedLine[] = [];
  for (const line of lines) {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 10) throw new ConvexError("Quantité invalide");
    const id = ctx.db.normalizeId("products", line.productId);
    const product = id ? await ctx.db.get(id) : null;
    if (!product || product.status !== "active") throw new ConvexError("Produit indisponible");
    const variant = await ctx.db
      .query("productVariants")
      .withIndex("by_sku", (q) => q.eq("sku", line.sku))
      .first();
    if (variant && variant.productId !== product._id) throw new ConvexError("Variante invalide");
    if (!variant && line.sku !== product.sku) throw new ConvexError("Variante invalide");
    const inv = await ctx.db
      .query("inventory")
      .withIndex("by_sku", (q) => q.eq("sku", line.sku))
      .first();
    priced.push({
      product,
      sku: line.sku,
      finish: variant?.finish,
      qty: line.qty,
      unitPrice: product.price + (variant?.priceDelta ?? 0),
      stock: inv?.stock ?? 0,
    });
  }
  return priced;
}

export async function findCoupon(ctx: Ctx, code: string | undefined, subtotal: number, now: number) {
  if (!code) return null;
  const c = await ctx.db
    .query("coupons")
    .withIndex("by_code", (q) => q.eq("code", code.trim().toUpperCase()))
    .first();
  if (!c || !c.active) return { error: "invalid" as const };
  if ((c.startsAt && now < c.startsAt) || (c.endsAt && now > c.endsAt)) return { error: "expired" as const };
  if (c.maxUses && c.uses >= c.maxUses) return { error: "exhausted" as const };
  if (subtotal < c.minSubtotal) return { error: "minimum" as const, minSubtotal: c.minSubtotal };
  const discount = Math.min(subtotal, c.type === "percent" ? Math.round((subtotal * c.value) / 100) : c.value);
  return { coupon: c, discount };
}

export async function quoteTotals(ctx: Ctx, lines: PricedLine[], zoneId: string | undefined, couponCode: string | undefined, now: number) {
  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const couponResult = await findCoupon(ctx, couponCode, subtotal, now);
  const coupon = couponResult && "coupon" in couponResult ? couponResult.coupon : null;
  const discount: number = couponResult && "coupon" in couponResult ? (couponResult.discount ?? 0) : 0;
  const zone = zoneId
    ? await ctx.db
        .query("deliveryZones")
        .withIndex("by_zone", (q) => q.eq("zoneId", zoneId))
        .first()
    : null;
  const after = subtotal - discount;
  const deliveryFee = !zone ? 0 : zone.freeFrom != null && after >= zone.freeFrom ? 0 : zone.fee;
  return {
    subtotal,
    discount,
    deliveryFee,
    total: after + deliveryFee,
    zone,
    couponError: couponResult && "error" in couponResult ? couponResult.error : null,
    coupon,
  };
}
