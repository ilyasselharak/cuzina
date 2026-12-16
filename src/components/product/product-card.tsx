"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { Badge } from "@/components/ui/badge";
import { track, toItem } from "@/lib/analytics";
import { mediaFit, mediaFrame } from "@/lib/media";
import { genuineDiscount } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { AddToCartButton, WhatsAppOrder, WishlistButton } from "./actions";
import { Price, StockStatus } from "./price";
import { QuickView } from "./quick-view";

export type CardContext = { brandName: string; whatsapp: string; listName?: string; index?: number };

export function ProductCard({ product, ctx, layout = "grid", priority = false }: { product: Product; ctx: CardContext; layout?: "grid" | "list"; priority?: boolean }) {
  const { dict, locale, href, t } = useI18n();
  const [quick, setQuick] = useState(false);
  const [primary, secondary] = product.images;
  const d = genuineDiscount(product.price, product.compareAtPrice);
  const url = href(`/produit/${product.slug}`);
  const onSelect = () => track("select_item", { item_list_name: ctx.listName, items: [toItem(product, { index: ctx.index })] });

  return (
    <article className={cn("group/card relative", layout === "list" && "grid grid-cols-[minmax(0,150px)_1fr] gap-5 border-b border-line pb-6 sm:grid-cols-[220px_1fr] sm:gap-8")}>
      <div className={cn("relative aspect-[4/5] overflow-hidden", mediaFrame(primary?.src))}>
        <Link href={url} onClick={onSelect} className="absolute inset-0" aria-label={t(product.name)}>
          {primary && (
            <Image
              src={primary.src}
              alt={t(primary.alt)}
              fill
              priority={priority}
              sizes={layout === "list" ? "(max-width: 640px) 150px, 220px" : "(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"}
              className={cn(mediaFit(primary.src), "transition duration-[1200ms] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.035]", secondary && "group-hover/card:opacity-0")}
            />
          )}
          {secondary && (
            <Image
              src={secondary.src}
              alt=""
              fill
              sizes={layout === "list" ? "220px" : "(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"}
              className={cn(mediaFit(secondary.src), "scale-[1.035] opacity-0 transition duration-[1200ms] ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100")}
            />
          )}
        </Link>

        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {d && <Badge tone="champagne">−{d.pct}%</Badge>}
          {product.isNew && <Badge tone="forest">{dict.common.new}</Badge>}
          {product.demo && <Badge tone="demo">{locale === "ar" ? "تجريبي" : "Démo"}</Badge>}
        </div>
        <WishlistButton slug={product.slug} size="sm" className="absolute end-3 top-3" />

        {layout === "grid" && (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-end gap-2 transition duration-500 ease-[var(--ease-out-expo)] md:translate-y-3 md:opacity-0 md:group-focus-within/card:translate-y-0 md:group-focus-within/card:opacity-100 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100">
            <button
              type="button"
              onClick={() => setQuick(true)}
              className="me-auto hidden h-11 items-center gap-2 rounded-full bg-ivory/90 px-4 text-[0.78rem] font-semibold text-forest backdrop-blur transition hover:bg-white md:inline-flex"
            >
              <Eye className="h-4 w-4" strokeWidth={1.6} />
              {dict.product.quickView}
            </button>
            <WhatsAppOrder product={product} number={ctx.whatsapp} compact />
            <AddToCartButton product={product} variant="icon" listName={ctx.listName} />
          </div>
        )}
      </div>

      <div className={cn(layout === "grid" ? "pt-4" : "flex flex-col justify-center")}>
        <p className="eyebrow mb-1.5 !text-[0.66rem]">{ctx.brandName}</p>
        <h3 className={cn("font-medium leading-snug text-ink", layout === "grid" ? "text-[0.95rem]" : "text-lg")}>
          <Link href={url} onClick={onSelect} className="link-underline">
            {t(product.name)}
          </Link>
        </h3>
        {layout === "list" && <p className="mt-2 line-clamp-2 max-w-xl text-sm text-ink-600">{t(product.short)}</p>}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <Price price={product.price} compareAt={product.compareAtPrice} locale={locale} previousLabel={dict.product.previousPrice} />
          <StockStatus stock={product.stock} labels={dict.product} className="!text-[0.72rem]" />
        </div>
        {layout === "list" && (
          <div className="mt-4 flex flex-wrap gap-2">
            <AddToCartButton product={product} className="h-11 px-5 text-[0.82rem]" listName={ctx.listName} />
            <WhatsAppOrder product={product} number={ctx.whatsapp} className="h-11 px-4 text-[0.82rem]" />
          </div>
        )}
      </div>
      <QuickView open={quick} onClose={() => setQuick(false)} product={product} ctx={ctx} />
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton aspect-[4/5]" />
      <div className="skeleton mt-4 h-3 w-16" />
      <div className="skeleton mt-2 h-4 w-3/4" />
      <div className="skeleton mt-3 h-4 w-24" />
    </div>
  );
}
