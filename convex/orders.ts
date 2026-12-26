import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { getViewer } from "./lib/auth";
import { priceLines, quoteTotals } from "./lib/pricing";
import { refreshCard } from "./lib/products";
import { getSettings } from "./lib/settings";
import { normalizeMoroccanPhone } from "../src/lib/phone";

const vLine = v.object({ productId: v.string(), sku: v.string(), qty: v.number() });

/** Server-side totals for the checkout summary (never trust client prices). */
export const quote = query({
  args: { lines: v.array(vLine), zoneId: v.optional(v.string()), couponCode: v.optional(v.string()) },
  handler: async (ctx, { lines, zoneId, couponCode }) => {
    if (lines.length === 0) return null;
    try {
      const priced = await priceLines(ctx, lines);
      const t = await quoteTotals(ctx, priced, zoneId, couponCode, Date.now());
      const settings = await getSettings(ctx);
      return {
        subtotal: t.subtotal,
        discount: t.discount,
        deliveryFee: t.deliveryFee,
        total: t.total,
        couponError: t.couponError,
        couponLabel: t.coupon?.label ?? t.coupon?.code ?? null,
        codAvailable: settings.codEnabled && Boolean(t.zone?.cod),
        transferAvailable: settings.bankTransferEnabled,
        unavailable: priced.filter((l) => l.stock < l.qty).map((l) => l.sku),
      };
    } catch (e) {
      return { error: e instanceof ConvexError ? String(e.data) : "Erreur" } as const;
    }
  },
});

function randomToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const create = mutation({
  args: {
    locale: v.union(v.literal("fr"), v.literal("ar")),
    customer: v.object({ name: v.string(), phone: v.string(), zoneId: v.string(), address: v.string(), notes: v.optional(v.string()) }),
    lines: v.array(vLine),
    couponCode: v.optional(v.string()),
    paymentMethod: v.union(v.literal("cod"), v.literal("transfer")),
    /** Honeypot: real customers never fill it. */
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.website) throw new ConvexError("Requête refusée");
    const now = Date.now();
    const name = args.customer.name.trim().replace(/\s+/g, " ");
    const address = args.customer.address.trim();
    const notes = args.customer.notes?.trim().slice(0, 500) || undefined;
    if (name.length < 2 || name.length > 80) throw new ConvexError("Nom invalide");
    if (address.length < 5 || address.length > 300) throw new ConvexError("Adresse invalide");
    const phone = normalizeMoroccanPhone(args.customer.phone);
    if (!phone) throw new ConvexError("Téléphone invalide");

    const zone = await ctx.db
      .query("deliveryZones")
      .withIndex("by_zone", (q) => q.eq("zoneId", args.customer.zoneId))
      .first();
    if (!zone || !zone.active) throw new ConvexError("Ville non desservie");

    const settings = await getSettings(ctx);
    if (args.paymentMethod === "cod" && !(settings.codEnabled && zone.cod)) throw new ConvexError("Paiement à la livraison indisponible");
    if (args.paymentMethod === "transfer" && !settings.bankTransferEnabled) throw new ConvexError("Virement indisponible");

    // Anti-abuse: at most 3 orders per phone number per 10 minutes.
    let customer = await ctx.db
      .query("customers")
      .withIndex("by_phone", (q) => q.eq("phone", phone))
      .first();
    if (customer) {
      const recent = await ctx.db
        .query("orders")
        .withIndex("by_customer", (q) => q.eq("customerId", customer!._id).gt("createdAt", now - 10 * 60_000))
        .collect();
      if (recent.length >= 3) throw new ConvexError("Trop de commandes, réessayez plus tard");
    }

    const priced = await priceLines(ctx, args.lines);
    for (const l of priced) if (l.stock < l.qty) throw new ConvexError(`Stock insuffisant: ${l.sku}`);
    const t = await quoteTotals(ctx, priced, zone.zoneId, args.couponCode, now);
    if (args.couponCode && t.couponError) throw new ConvexError("Code promo invalide");

    // Reserve stock.
    for (const l of priced) {
      const inv = await ctx.db
        .query("inventory")
        .withIndex("by_sku", (q) => q.eq("sku", l.sku))
        .first();
      if (!inv || inv.stock < l.qty) throw new ConvexError(`Stock insuffisant: ${l.sku}`);
      await ctx.db.patch(inv._id, { stock: inv.stock - l.qty, updatedAt: now });
    }
    for (const id of new Set(priced.map((l) => l.product._id))) await refreshCard(ctx, id);
    if (t.coupon) await ctx.db.patch(t.coupon._id, { uses: t.coupon.uses + 1 });

    if (customer) {
      await ctx.db.patch(customer._id, { name, city: zone.city.fr, address, orders: customer.orders + 1, totalSpent: customer.totalSpent + t.total, lastOrderAt: now });
    } else {
      const id = await ctx.db.insert("customers", { phone, name, city: zone.city.fr, address, orders: 1, totalSpent: t.total, createdAt: now, lastOrderAt: now });
      customer = await ctx.db.get(id);
    }

    const counter = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", "orders"))
      .first();
    const seq = (counter?.value ?? 1000) + 1;
    if (counter) await ctx.db.patch(counter._id, { value: seq });
    else await ctx.db.insert("counters", { name: "orders", value: seq });
    const number = `CZ${new Date(now).getUTCFullYear().toString().slice(2)}-${seq}`;
    const token = randomToken();
    const viewer = await getViewer(ctx);

    const orderId = await ctx.db.insert("orders", {
      number,
      token,
      customer: { name, phone, city: zone.city.fr, zoneId: zone.zoneId, address, notes },
      customerId: customer!._id,
      userId: viewer?.id,
      locale: args.locale,
      items: priced.map((l) => ({
        productId: l.product._id,
        sku: l.sku,
        slug: l.product.slug,
        name: l.product.card?.name[args.locale] ?? l.product.slug,
        finish: l.finish,
        unitPrice: l.unitPrice,
        qty: l.qty,
        image: l.product.card?.images[0]?.src ?? "",
      })),
      subtotal: t.subtotal,
      discount: t.discount,
      deliveryFee: t.deliveryFee,
      total: t.total,
      couponCode: t.coupon?.code,
      paymentMethod: args.paymentMethod,
      status: "pending",
      history: [{ status: "pending", at: now }],
      source: "web",
      createdAt: now,
    });
    await ctx.scheduler.runAfter(0, internal.darnaOrders.send, { orderId });
    return { orderId, number, token, total: t.total };
  },
});

/** Confirmation page: requires the secret token returned at checkout. */
export const confirmation = query({
  args: { number: v.string(), token: v.string() },
  handler: async (ctx, { number, token }) => {
    const o = await ctx.db
      .query("orders")
      .withIndex("by_number", (q) => q.eq("number", number))
      .first();
    if (!o || o.token !== token) return null;
    return {
      number: o.number,
      status: o.status,
      items: o.items.map((i) => ({ name: i.name, qty: i.qty, unitPrice: i.unitPrice, image: i.image, slug: i.slug, sku: i.sku })),
      subtotal: o.subtotal,
      discount: o.discount,
      deliveryFee: o.deliveryFee,
      total: o.total,
      paymentMethod: o.paymentMethod,
      city: o.customer.city,
      firstName: o.customer.name.split(" ")[0],
      createdAt: o.createdAt,
    };
  },
});

/** Signed-in customers can list their own orders. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const viewer = await getViewer(ctx);
    if (!viewer) return [];
    const rows = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", viewer.id))
      .order("desc")
      .take(50);
    return rows.map((o) => ({ number: o.number, status: o.status, total: o.total, createdAt: o.createdAt, items: o.items.length }));
  },
});

export const newsletterSignup = mutation({
  args: { email: v.string(), locale: v.string() },
  handler: async (ctx, { email, locale }) => {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 200) throw new ConvexError("E-mail invalide");
    const exists = await ctx.db
      .query("newsletter")
      .withIndex("by_email", (q) => q.eq("email", e))
      .first();
    if (!exists) await ctx.db.insert("newsletter", { email: e, locale: locale === "ar" ? "ar" : "fr", createdAt: Date.now() });
    return true;
  },
});
