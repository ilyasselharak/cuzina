"use client";

import { useEffect, useRef } from "react";
import { ProductCard } from "@/components/product/product-card";
import { track, toItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Brand, Product } from "@/lib/types";

/** Product grid / rail that reports `view_item_list` once when it enters the viewport. */
export function ProductGrid({ products, brands, whatsapp, listName, rail = false, layout = "grid", priorityCount = 0 }: { products: Product[]; brands: Pick<Brand, "slug" | "name">[]; whatsapp: string; listName: string; rail?: boolean; layout?: "grid" | "list"; priorityCount?: number }) {
  const ref = useRef<HTMLUListElement>(null);
  const names = new Map(brands.map((b) => [b.slug, b.name]));
  const key = `${listName}:${products.map((p) => p.sku).join(",")}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      track("view_item_list", { item_list_name: listName, items: products.slice(0, 20).map((p, i) => toItem(p, { index: i })) }, key);
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <ul
      ref={ref}
      className={cn(
        layout === "list"
          ? "space-y-6"
          : rail
            ? "no-scrollbar -mx-[clamp(1rem,4vw,3.5rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1rem,4vw,3.5rem)] pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-12 sm:overflow-visible sm:px-0 lg:grid-cols-4"
            : "grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4",
      )}
    >
      {products.map((p, i) => (
        <li key={p.id} className={cn(rail && layout === "grid" && "w-[72vw] shrink-0 snap-start sm:w-auto")}>
          <ProductCard product={p} layout={layout} priority={i < priorityCount} ctx={{ brandName: names.get(p.brand) ?? p.brand, whatsapp, listName, index: i }} />
        </li>
      ))}
    </ul>
  );
}
