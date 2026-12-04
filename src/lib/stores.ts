"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  sku: string;
  slug: string;
  name: { fr: string; ar: string };
  image: string;
  /** Display price only: totals are always recomputed by the server. */
  unitPrice: number;
  finish?: string;
  qty: number;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

const storage = createJSONStorage(() => localStorage);

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.sku === item.sku);
          const items = existing
            ? s.items.map((i) => (i.sku === item.sku ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
            : [...s.items, { ...item, qty: Math.min(10, qty) }];
          return { items };
        }),
      setQty: (sku, qty) => set((s) => ({ items: s.items.map((i) => (i.sku === sku ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)) })),
      remove: (sku) => set((s) => ({ items: s.items.filter((i) => i.sku !== sku) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "cuzina-cart", storage, partialize: (s) => ({ items: s.items }) },
  ),
);

type ListState = { ids: string[]; toggle: (id: string) => boolean; has: (id: string) => boolean; clear: () => void; set: (ids: string[]) => void };

const listStore = (name: string, max: number) =>
  create<ListState>()(
    persist(
      (set, get) => ({
        ids: [],
        toggle: (id) => {
          const has = get().ids.includes(id);
          if (!has && get().ids.length >= max) return false;
          set({ ids: has ? get().ids.filter((x) => x !== id) : [...get().ids, id] });
          return true;
        },
        has: (id) => get().ids.includes(id),
        clear: () => set({ ids: [] }),
        set: (ids) => set({ ids: ids.slice(0, max) }),
      }),
      { name, storage },
    ),
  );

/** Wishlist and comparison store product slugs. */
export const useWishlist = listStore("cuzina-wishlist", 100);
export const useCompare = listStore("cuzina-compare", 4);

type RecentState = { slugs: string[]; push: (slug: string) => void };
export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      slugs: [],
      push: (slug) => set((s) => ({ slugs: [slug, ...s.slugs.filter((x) => x !== slug)].slice(0, 12) })),
    }),
    { name: "cuzina-recent", storage },
  ),
);

/** True after the first client render: persisted stores are safe to display. */
const noopSubscribe = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
