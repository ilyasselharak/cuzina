"use client";

import { isRealPhone } from "@/lib/contact";
import { useQuery } from "convex/react";
import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { WhatsAppIcon } from "@/components/product/actions";
import { convexConfigured } from "@/components/providers/convex";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { formatMAD } from "@/lib/money";

export function Confirmation({ whatsapp }: { whatsapp: string }) {
  const sp = useSearchParams();
  const n = sp.get("n") ?? "";
  const tk = sp.get("t") ?? "";
  if (!convexConfigured || !n || !tk) return <Done number={n} whatsapp={whatsapp} order={null} />;
  return <Loaded number={n} token={tk} whatsapp={whatsapp} />;
}

function Loaded({ number, token, whatsapp }: { number: string; token: string; whatsapp: string }) {
  const order = useQuery(api.orders.confirmation, { number, token });
  if (order === undefined) return <div className="skeleton mx-auto h-80 max-w-2xl" aria-busy="true" />;
  return <Done number={number} whatsapp={whatsapp} order={order} />;
}

function Done({ number, whatsapp, order }: { number: string; whatsapp: string; order: { items: { name: string; qty: number; unitPrice: number; image: string; sku: string }[]; subtotal: number; discount: number; deliveryFee: number; total: number; firstName: string; city: string } | null }) {
  const { dict, locale, href } = useI18n();
  const msg = encodeURIComponent(`${locale === "ar" ? "مرحباً، رقم طلبي" : "Bonjour, ma commande n°"} ${number}`);
  return (
    <div className="mx-auto max-w-2xl text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-success" strokeWidth={1.2} />
      <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)] font-medium leading-tight tracking-tight text-forest">
        {order?.firstName ? `${order.firstName}, ` : ""}
        {dict.confirmation.title}
      </h1>
      {number && (
        <p className="mt-4 text-ink-600">
          {dict.confirmation.number} <strong className="font-semibold text-forest" dir="ltr">{number}</strong>
        </p>
      )}
      <p className="mx-auto mt-3 max-w-md text-ink-600">{dict.confirmation.text}</p>
      {order && (
        <div className="mt-10 bg-ivory-200 p-6 text-start">
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.sku} className="flex items-center gap-4 py-3">
                <span className="relative h-16 w-12 shrink-0 bg-[#eee8dc]">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}</span>
                <span className="flex-1 text-sm text-forest">{i.name} × {i.qty}</span>
                <span className="text-sm font-semibold tabular-nums">{formatMAD(i.unitPrice * i.qty, locale)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt>{dict.checkout.deliveryFee} · {order.city}</dt><dd>{order.deliveryFee === 0 ? dict.checkout.free : formatMAD(order.deliveryFee, locale)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt>{dict.checkout.discount}</dt><dd>−{formatMAD(order.discount, locale)}</dd></div>}
            <div className="flex justify-between text-base font-semibold text-forest"><dt>{dict.checkout.total}</dt><dd>{formatMAD(order.total, locale)}</dd></div>
          </dl>
        </div>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href={href("/")} className={buttonClass("primary", "md")}>{dict.confirmation.back}</Link>
        {isRealPhone(whatsapp) && (
          <a href={`https://wa.me/${whatsapp}?text=${msg}`} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "md")}>
            <WhatsAppIcon className="h-[18px] w-[18px]" /> {dict.confirmation.whatsapp}
          </a>
        )}
      </div>
    </div>
  );
}
