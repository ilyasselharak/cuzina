"use client";

/**
 * Conversion tracking for GA4 / GTM / Meta Pixel.
 *  - Only whitelisted, non-personal fields are ever sent (no name, phone, address, e-mail).
 *  - Each event can carry a dedupe key; repeats in the same session are dropped
 *    (purchase is keyed by order number so a refresh never double-counts revenue).
 */

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity?: number;
  index?: number;
};

type EventName =
  | "view_item"
  | "view_item_list"
  | "select_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "begin_checkout"
  | "purchase"
  | "search"
  | "whatsapp_click";

type Params = {
  currency?: "MAD";
  value?: number;
  items?: AnalyticsItem[];
  item_list_id?: string;
  item_list_name?: string;
  transaction_id?: string;
  shipping?: number;
  coupon?: string;
  search_term?: string;
  context?: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const ALLOWED_ITEM_KEYS: (keyof AnalyticsItem)[] = ["item_id", "item_name", "item_brand", "item_category", "item_variant", "price", "quantity", "index"];
const seen = new Set<string>();

function sanitize(p: Params): Params {
  const out: Params = {};
  if (p.currency) out.currency = "MAD";
  if (typeof p.value === "number") out.value = Math.round(p.value * 100) / 100;
  if (p.item_list_id) out.item_list_id = p.item_list_id.slice(0, 60);
  if (p.item_list_name) out.item_list_name = p.item_list_name.slice(0, 80);
  if (p.transaction_id) out.transaction_id = p.transaction_id.slice(0, 40);
  if (typeof p.shipping === "number") out.shipping = p.shipping;
  if (p.coupon) out.coupon = p.coupon.slice(0, 30);
  // Search terms can contain anything a visitor types: strip digits and e-mail-like strings.
  if (p.search_term) out.search_term = p.search_term.replace(/\S+@\S+/g, "").replace(/\d{6,}/g, "").slice(0, 80);
  if (p.context) out.context = p.context.slice(0, 40);
  if (p.items) out.items = p.items.slice(0, 50).map((i) => Object.fromEntries(ALLOWED_ITEM_KEYS.filter((k) => i[k] !== undefined).map((k) => [k, i[k]])) as AnalyticsItem);
  return out;
}

function alreadySent(key: string) {
  if (seen.has(key)) return true;
  seen.add(key);
  try {
    const k = `cz-evt:${key}`;
    if (sessionStorage.getItem(k)) return true;
    sessionStorage.setItem(k, "1");
  } catch {}
  return false;
}

const META: Partial<Record<EventName, string>> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  search: "Search",
  whatsapp_click: "Contact",
};

export function track(event: EventName, params: Params = {}, dedupeKey?: string) {
  if (typeof window === "undefined") return;
  if (dedupeKey && alreadySent(`${event}:${dedupeKey}`)) return;
  const clean = sanitize({ currency: "MAD", ...params });
  window.dataLayer = window.dataLayer || [];
  if (clean.items) window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ...(clean.items ? { ecommerce: clean } : clean) });
  window.gtag?.("event", event, clean);
  const meta = META[event];
  if (meta && window.fbq) {
    window.fbq("track", meta, {
      currency: "MAD",
      value: clean.value,
      content_ids: clean.items?.map((i) => i.item_id),
      content_type: "product",
      ...(event === "search" ? { search_string: clean.search_term } : {}),
    });
  }
}

export const toItem = (p: { sku: string; name: { fr: string }; brand: string; category: string; price: number }, extra: Partial<AnalyticsItem> = {}): AnalyticsItem => ({
  item_id: p.sku,
  item_name: p.name.fr,
  item_brand: p.brand,
  item_category: p.category,
  price: p.price,
  ...extra,
});
