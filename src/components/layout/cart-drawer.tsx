"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/components/providers/i18n";
import { WhatsAppIcon } from "@/components/product/actions";
import { Drawer } from "@/components/ui/overlay";
import { buttonClass } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { formatMAD } from "@/lib/money";
import { useCart, useHydrated } from "@/lib/stores";
import { isRealPhone } from "@/lib/contact";
import { whatsappLink } from "@/lib/whatsapp";

export function CartDrawer({ whatsapp }: { whatsapp: string }) {
  const { dict, locale, href, t } = useI18n();
  const hydrated = useHydrated();
  const { items, open, setOpen, setQty, remove } = useCart();
  const list = hydrated ? items : [];
  const subtotal = list.reduce((n, i) => n + i.unitPrice * i.qty, 0);
  const close = () => setOpen(false);

  return (
    <Drawer
      open={open}
      onClose={close}
      title={`${dict.cart.title}${list.length ? ` (${list.reduce((n, i) => n + i.qty, 0)})` : ""}`}
      footer={
        list.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-600">{dict.cart.subtotal}</span>
              <span className="text-xl font-semibold tabular-nums text-forest">{formatMAD(subtotal, locale)}</span>
            </div>
            <p className="text-xs text-ink-500">
              {dict.cart.delivery} : {dict.cart.deliveryCalc}
            </p>
            <Link
              href={href("/commande")}
              onClick={() => {
                close();
                track("begin_checkout", { value: subtotal, items: list.map((i) => ({ item_id: i.sku, item_name: i.name.fr, price: i.unitPrice, quantity: i.qty })) });
              }}
              className={buttonClass("primary", "lg", "w-full")}
            >
              {dict.cart.checkout}
            </Link>
            {isRealPhone(whatsapp) && (
              <a
                href={whatsappLink(whatsapp, list.map((i) => ({ name: t(i.name), sku: i.sku, qty: i.qty, price: i.unitPrice })), locale)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { value: subtotal, context: "cart" })}
                className={buttonClass("whatsapp", "md", "w-full")}
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
                {dict.cart.whatsapp}
              </a>
            )}
          </div>
        )
      }
    >
      {list.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full border border-line text-forest">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.3} />
          </span>
          <p className="mt-6 text-lg font-medium text-forest">{dict.cart.empty}</p>
          <Link href={href("/boutique")} onClick={close} className={buttonClass("outline", "md", "mt-8")}>
            {dict.cart.emptyCta}
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line px-6">
          {list.map((i) => (
            <li key={i.sku} className="flex gap-4 py-5">
              <Link href={href(`/produit/${i.slug}`)} onClick={close} className="relative h-28 w-[90px] shrink-0 overflow-hidden bg-[#eee8dc]">
                {i.image && <Image src={i.image} alt="" fill sizes="90px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={href(`/produit/${i.slug}`)} onClick={close} className="text-[0.92rem] font-medium leading-snug text-forest hover:underline">
                  {t(i.name)}
                </Link>
                <span className="mt-1 text-xs uppercase tracking-wider text-ink-500" dir="ltr">
                  {i.sku}
                </span>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex h-9 items-center border border-line-strong" role="group" aria-label={dict.product.quantity}>
                    <button type="button" onClick={() => setQty(i.sku, i.qty - 1)} disabled={i.qty <= 1} className="grid h-full w-9 place-items-center text-forest disabled:opacity-30" aria-label="−1">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                      {i.qty}
                    </span>
                    <button type="button" onClick={() => setQty(i.sku, i.qty + 1)} disabled={i.qty >= 10} className="grid h-full w-9 place-items-center text-forest disabled:opacity-30" aria-label="+1">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-[0.95rem] font-semibold tabular-nums text-forest">{formatMAD(i.unitPrice * i.qty, locale)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  remove(i.sku);
                  track("remove_from_cart", { value: i.unitPrice * i.qty, items: [{ item_id: i.sku, item_name: i.name.fr, price: i.unitPrice, quantity: i.qty }] });
                }}
                className="-me-2 grid h-9 w-9 shrink-0 place-items-center self-start rounded-full text-ink-500 hover:bg-forest/5 hover:text-danger"
                aria-label={`${dict.cart.remove} ${t(i.name)}`}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
