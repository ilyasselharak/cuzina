"use client";

import { Check, GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { track, toItem } from "@/lib/analytics";
import { useCart, useCompare, useHydrated, useWishlist } from "@/lib/stores";
import { isRealPhone } from "@/lib/contact";
import { whatsappLink } from "@/lib/whatsapp";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function WishlistButton({ slug, className, size = "md" }: { slug: string; className?: string; size?: "sm" | "md" }) {
  const { dict } = useI18n();
  const hydrated = useHydrated();
  const active = useWishlist((s) => s.ids.includes(slug));
  const toggle = useWishlist((s) => s.toggle);
  const on = hydrated && active;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={on}
      aria-label={on ? dict.product.wishlistRemove : dict.product.wishlistAdd}
      className={cn(
        "grid place-items-center rounded-full bg-ivory/85 text-forest backdrop-blur transition hover:bg-white",
        size === "sm" ? "h-9 w-9" : "h-11 w-11",
        className,
      )}
    >
      <Heart className={cn("h-[18px] w-[18px] transition", on && "fill-champagne stroke-champagne-600")} strokeWidth={1.5} />
    </button>
  );
}

export function CompareButton({ slug, className }: { slug: string; className?: string }) {
  const { dict } = useI18n();
  const hydrated = useHydrated();
  const active = useCompare((s) => s.ids.includes(slug));
  const toggle = useCompare((s) => s.toggle);
  const [full, setFull] = useState(false);
  const on = hydrated && active;
  return (
    <button
      type="button"
      onClick={() => setFull(!toggle(slug))}
      aria-pressed={on}
      className={cn("inline-flex items-center gap-2 text-[0.8rem] font-semibold text-forest hover:text-champagne-800", className)}
    >
      <GitCompareArrows className="h-4 w-4" strokeWidth={1.6} />
      {full ? dict.compare.max : on ? dict.product.compareRemove : dict.product.compareAdd}
    </button>
  );
}

type AddProps = { product: Product; sku?: string; qty?: number; className?: string; variant?: "full" | "icon"; listName?: string };

export function AddToCartButton({ product, sku, qty = 1, className, variant = "full", listName }: AddProps) {
  const { dict } = useI18n();
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [done, setDone] = useState(false);
  const v = product.variants.find((x) => x.sku === sku) ?? product.variants[0];
  const chosenSku = v?.sku ?? product.sku;
  const unitPrice = product.price + (v?.priceDelta ?? 0);
  const out = (v ? v.stock : product.stock) <= 0;
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add({ productId: product.id, sku: chosenSku, slug: product.slug, name: product.name, image: product.images[0]?.src ?? "", unitPrice, finish: v?.finish }, qty);
    track("add_to_cart", { value: unitPrice * qty, items: [toItem(product, { price: unitPrice, quantity: qty, item_variant: v?.finish, item_id: chosenSku })], item_list_name: listName });
    setDone(true);
    setTimeout(() => setDone(false), 1600);
    if (variant === "full") setOpen(true);
  };
  if (variant === "icon")
    return (
      <button type="button" onClick={onClick} disabled={out} aria-label={dict.product.addToCart} className={cn("grid h-11 w-11 place-items-center rounded-full bg-forest text-ivory transition hover:bg-forest-800 disabled:opacity-40", className)}>
        {done ? <Check className="h-[18px] w-[18px]" /> : <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />}
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={out}
      className={cn("inline-flex h-14 items-center justify-center gap-2.5 rounded-[2px] bg-forest px-8 text-[0.92rem] font-semibold text-ivory transition hover:bg-forest-800 disabled:opacity-45", className)}
    >
      {done ? <Check className="h-[18px] w-[18px]" /> : <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />}
      {out ? dict.product.outOfStock : done ? dict.product.added : dict.product.addToCart}
    </button>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.67.31c-.23.25-.87.85-.87 2.07s.89 2.4 1.02 2.57c.12.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export function WhatsAppOrder({ product, sku, qty = 1, number, className, compact }: { product: Product; sku?: string; qty?: number; number: string; className?: string; compact?: boolean }) {
  const { dict, locale, href, t } = useI18n();
  const v = product.variants.find((x) => x.sku === sku) ?? product.variants[0];
  const price = product.price + (v?.priceDelta ?? 0);
  if (!isRealPhone(number)) return null;
  const link = whatsappLink(number, [{ name: t(product.name) + (v ? ` — ${t(v.label)}` : ""), sku: v?.sku ?? product.sku, qty, price }], locale, absoluteUrl(href(`/produit/${product.slug}`)));
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { value: price * qty, items: [toItem(product, { price, quantity: qty })], context: "product" })}
      aria-label={compact ? dict.product.whatsapp : undefined}
      className={cn(
        compact
          ? "grid h-11 w-11 place-items-center rounded-full bg-ivory/90 text-[#14593a] backdrop-blur transition hover:bg-[#1f7a4d] hover:text-white"
          : "inline-flex h-14 items-center justify-center gap-2.5 rounded-[2px] border border-[#1f7a4d]/35 px-6 text-[0.9rem] font-semibold text-[#14593a] transition hover:border-[#1f7a4d] hover:bg-[#1f7a4d] hover:text-white",
        className,
      )}
    >
      <WhatsAppIcon className="h-[18px] w-[18px]" />
      {!compact && dict.product.whatsapp}
    </a>
  );
}
