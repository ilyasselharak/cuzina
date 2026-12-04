"use client";

import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { Btn, Card, PageHeader, StatusBadge, STATUS_LABEL, TableSkeleton, TextInput, date, mad, useSave } from "@/components/admin/ui";

const NEXT: Record<string, ("confirmed" | "shipped" | "delivered" | "cancelled" | "returned")[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export default function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = useQuery(api.admin.orders.get, { id: id as Id<"orders"> });
  const setStatus = useMutation(api.admin.orders.setStatus);
  const { run, busy } = useSave();
  const [note, setNote] = useState("");
  if (order === undefined) return <TableSkeleton />;
  if (!order) return <p>Commande introuvable.</p>;
  const wa = `https://wa.me/${order.customer.phone.replace("+", "")}`;
  return (
    <>
      <Link href="/admin/commandes" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-600 hover:text-forest"><ArrowLeft className="h-4 w-4" /> Commandes</Link>
      <PageHeader title={`Commande ${order.number}`} subtitle={`${date(order.createdAt)} · ${order.source} · ${order.locale.toUpperCase()}`} actions={<StatusBadge status={order.status} />} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card title="Articles">
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.sku} className="flex items-center gap-4 py-3">
                  <span className="relative h-16 w-12 shrink-0 bg-[#eee8dc]">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}</span>
                  <span className="flex-1 text-sm"><Link href={`/fr/produit/${i.slug}`} className="font-medium text-forest hover:underline">{i.name}</Link><span className="block text-xs text-ink-500">{i.sku}{i.finish ? ` · ${i.finish}` : ""}</span></span>
                  <span className="text-sm tabular-nums">{i.qty} × {mad(i.unitPrice)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt>Sous-total</dt><dd>{mad(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt>Remise {order.couponCode}</dt><dd>−{mad(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Livraison</dt><dd>{mad(order.deliveryFee)}</dd></div>
              <div className="flex justify-between text-base font-semibold text-forest"><dt>Total ({order.paymentMethod.toUpperCase()})</dt><dd>{mad(order.total)}</dd></div>
            </dl>
          </Card>
          <Card title="Historique">
            <ol className="space-y-3 text-sm">
              {order.history.map((h, i) => (
                <li key={i} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-forest" /><span><strong>{STATUS_LABEL[h.status]}</strong> · {date(h.at)}{h.by ? ` · ${h.by}` : ""}{h.note ? <span className="block text-ink-500">{h.note}</span> : null}</span></li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Client">
            <p className="font-medium text-forest">{order.customer.name}</p>
            <p className="mt-1 text-sm">{order.customer.phone}</p>
            <p className="mt-3 text-sm text-ink-600">{order.customer.address}<br />{order.customer.city}</p>
            {order.customer.notes && <p className="mt-3 border-l-2 border-champagne pl-3 text-sm italic text-ink-600">{order.customer.notes}</p>}
            <div className="mt-4 flex gap-2">
              <a href={`tel:${order.customer.phone}`} className="inline-flex h-10 items-center gap-2 border border-line-strong px-3 text-sm font-semibold text-forest"><Phone className="h-4 w-4" /> Appeler</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center border border-[#1f7a4d]/40 px-3 text-sm font-semibold text-[#14593a]">WhatsApp</a>
            </div>
          </Card>
          {NEXT[order.status].length > 0 && (
            <Card title="Changer le statut">
              <TextInput label="Note (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="mt-4 flex flex-wrap gap-2">
                {NEXT[order.status].map((s) => (
                  <Btn key={s} tone={s === "cancelled" || s === "returned" ? "danger" : "primary"} disabled={busy} onClick={() => run(() => setStatus({ id: order._id, status: s, note: note || undefined }), `Statut : ${STATUS_LABEL[s]}`).then(() => setNote(""))}>
                    {STATUS_LABEL[s]}
                  </Btn>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-500">L&apos;annulation ou le retour remettent le stock en vente.</p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
