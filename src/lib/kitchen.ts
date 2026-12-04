import type { L10n } from "./i18n/config";
import type { Model3D, Product } from "./types";

export type SceneProduct = {
  slug: string;
  name: L10n;
  price: number;
  image: string;
  model3d: Model3D | null;
  dimensions: Product["dimensions"] | null;
};

export type KitchenSlotKey = "fridge" | "oven" | "dishwasher" | "kettle" | "airfryer" | "mixer";

/** Where each appliance stands in the kitchen (base centre, metres). */
export const KITCHEN_SLOTS: Record<KitchenSlotKey, { pos: [number, number, number]; fallback: NonNullable<Product["dimensions"]> }> = {
  fridge: { pos: [-2.3, 0, -1.08], fallback: { widthMm: 910, heightMm: 1830, depthMm: 700 } },
  oven: { pos: [-1.4, 0.86, -1.1], fallback: { widthMm: 595, heightMm: 595, depthMm: 570 } },
  dishwasher: { pos: [-0.19, 0, -1.12], fallback: { widthMm: 600, heightMm: 850, depthMm: 600 } },
  kettle: { pos: [0.6, 0.92, -1.2], fallback: { widthMm: 220, heightMm: 250, depthMm: 160 } },
  airfryer: { pos: [1.45, 0.92, -1.14], fallback: { widthMm: 300, heightMm: 330, depthMm: 380 } },
  mixer: { pos: [2.1, 0.92, -1.18], fallback: { widthMm: 380, heightMm: 360, depthMm: 220 } },
};

/** Point where a hotspot marker floats for a slot. */
export function slotAnchor(key: KitchenSlotKey, product: SceneProduct | null): [number, number, number] {
  const s = KITCHEN_SLOTS[key];
  const d = product?.dimensions ?? s.fallback;
  return [s.pos[0], s.pos[1] + (d.heightMm / 1000) * (key === "fridge" ? 0.62 : 0.75), s.pos[2] + d.depthMm / 2000 + 0.04];
}

/** Parses admin "slot:slug" entries into a slot → slug map. */
export function parseKitchenItems(items: string[]) {
  return Object.fromEntries(items.map((s) => s.split(":")).filter((x) => x.length === 2)) as Partial<Record<KitchenSlotKey, string>>;
}
