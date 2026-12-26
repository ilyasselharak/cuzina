import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalAction, internalQuery } from "./_generated/server";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const RETRY_DELAYS = [MINUTE, 5 * MINUTE, 30 * MINUTE, 2 * HOUR, 12 * HOUR, 24 * HOUR];

type OrderForDarna = Pick<Doc<"orders">, "number" | "createdAt" | "subtotal" | "discount" | "deliveryFee" | "total" | "paymentMethod"> & {
  customer: Pick<Doc<"orders">["customer"], "name" | "phone" | "city" | "address" | "notes">;
  items: Pick<Doc<"orders">["items"][number], "name" | "sku" | "qty" | "unitPrice">[];
};

/** The order as the Electro Darna admin expects it. Amounts are already in MAD. */
export function toDarnaOrder(o: OrderForDarna) {
  const { name, phone, city, address, notes } = o.customer;
  return {
    number: o.number,
    createdAt: o.createdAt,
    customer: { name, phone, city, address, ...(notes ? { note: notes } : {}) },
    items: o.items.map((i) => ({ name: i.name, sku: i.sku, quantity: i.qty, unitPrice: i.unitPrice, lineTotal: i.unitPrice * i.qty })),
    subtotal: o.subtotal,
    discount: o.discount,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paymentMethod: o.paymentMethod,
  };
}

export const read = internalQuery({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const o = await ctx.db.get(orderId);
    return o ? toDarnaOrder(o) : null;
  },
});

/** Sends one order to the Electro Darna admin; retries later when Darna is unreachable. */
export const send = internalAction({
  args: { orderId: v.id("orders"), attempt: v.optional(v.number()) },
  handler: async (ctx, { orderId, attempt = 0 }): Promise<null> => {
    const url = process.env.ELECTRODARNA_ORDERS_URL;
    const key = process.env.ELECTRODARNA_ORDERS_KEY;
    if (!url || !key) {
      console.log("Electro Darna: ELECTRODARNA_ORDERS_URL / ELECTRODARNA_ORDERS_KEY not set, order not sent");
      return null;
    }
    const order: ReturnType<typeof toDarnaOrder> | null = await ctx.runQuery(internal.darnaOrders.read, { orderId });
    if (!order) return null;

    let failure: string;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(order),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) return null;
      if (res.status === 400) {
        const reason = await res.text().catch(() => "");
        console.error(`Electro Darna: order ${order.number} refused: ${reason.slice(0, 300)}`);
        return null;
      }
      failure = `HTTP ${res.status}`;
    } catch (e) {
      failure = e instanceof Error ? e.name : "network error";
    }

    if (attempt < RETRY_DELAYS.length) await ctx.scheduler.runAfter(RETRY_DELAYS[attempt], internal.darnaOrders.send, { orderId, attempt: attempt + 1 });
    else console.error(`Electro Darna: order ${order.number} not sent after ${attempt + 1} attempts (${failure})`);
    return null;
  },
});

export const listSince = internalQuery({
  args: { since: v.number(), cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { since, cursor }) => {
    const { page, isDone, continueCursor } = await ctx.db
      .query("orders")
      .withIndex("by_created", (q) => q.gte("createdAt", since))
      .paginate({ cursor, numItems: 100 });
    return { ids: page.map((o) => o._id), isDone, continueCursor };
  },
});

/** Sends every order created since `since` (ms) again. Safe to repeat: Darna ignores known numbers. */
export const resend = internalAction({
  args: { since: v.number() },
  handler: async (ctx, { since }): Promise<number> => {
    let scheduled = 0;
    let cursor: string | null = null;
    for (;;) {
      const batch: { ids: Doc<"orders">["_id"][]; isDone: boolean; continueCursor: string } = await ctx.runQuery(internal.darnaOrders.listSince, { since, cursor });
      for (const orderId of batch.ids) await ctx.scheduler.runAfter(200 * scheduled++, internal.darnaOrders.send, { orderId });
      if (batch.isDone) return scheduled;
      cursor = batch.continueCursor;
    }
  },
});
