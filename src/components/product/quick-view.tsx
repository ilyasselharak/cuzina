"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { Modal } from "@/components/ui/overlay";
import { track, toItem } from "@/lib/analytics";
import { mediaFit, mediaFrame } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { AddToCartButton, WhatsAppOrder } from "./actions";
import { Price, StockStatus } from "./price";
import type { CardContext } from "./product-card";

export function QuickView({ open, onClose, product, ctx }: { open: boolean; onClose: () => void; product: Product; ctx: CardContext }) {
  const { dict, locale, href, t } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (open) track("view_item", { value: product.price, items: [toItem(product)], context: "quick_view" }, `qv:${product.sku}`);
  }, [open, product]);
  const img = product.images[i] ?? product.images[0];
  return (
    <Modal open={open} onClose={onClose} label={`${dict.product.quickView} — ${t(product.name)}`}>
      <div className="grid md:grid-cols-[1.1fr_1fr]">
        <div className={cn("relative", mediaFrame(img?.src))}>
          <div className="relative aspect-[4/5]">{img && <Image src={img.src} alt={t(img.alt)} fill sizes="(max-width: 768px) 100vw, 50vw" className={mediaFit(img.src)} />}</div>
          {product.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
              {product.images.map((im, k) => (
                <button key={im.src} type="button" onClick={() => setI(k)} aria-label={t(im.alt)} className={cn("h-1.5 w-8 rounded-full transition", k === i ? "bg-forest" : "bg-forest/20")} />
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col p-7 sm:p-10">
          <p className="eyebrow">{ctx.brandName}</p>
          <h2 className="mt-3 text-[1.7rem] font-medium leading-tight tracking-tight text-forest">{t(product.name)}</h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-600">{t(product.short)}</p>
          <div className="mt-6 flex items-center justify-between border-y border-line py-5">
            <Price price={product.price} compareAt={product.compareAtPrice} locale={locale} size="lg" previousLabel={dict.product.previousPrice} />
            <StockStatus stock={product.stock} labels={dict.product} />
          </div>
          <div className="mt-6 grid gap-3">
            <AddToCartButton product={product} className="w-full" listName={ctx.listName} />
            <WhatsAppOrder product={product} number={ctx.whatsapp} className="w-full" />
          </div>
          <Link href={href(`/produit/${product.slug}`)} className="mt-auto pt-8 text-[0.85rem] font-semibold text-forest underline-offset-4 hover:underline">
            {dict.product.viewProduct} →
          </Link>
        </div>
      </div>
    </Modal>
  );
}
