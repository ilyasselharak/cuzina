"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Empty, PageHeader, StatusBadge, STATUS_LABEL, TableSkeleton, date, mad } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

type Status = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "returned";

function Orders() {
  const sp = useSearchParams();
  const router = useRouter();
  const status = (sp.get("status") as Status | null) ?? undefined;
  const [q, setQ] = useState("");
  const orders = useQuery(api.admin.orders.list, { status, q: q || undefined });
  return (
    <>
      <PageHeader title="Commandes" subtitle="Les commandes en attente doivent être confirmées par téléphone." />
      <div className="mb-5 flex flex-wrap gap-2">
        {[undefined, "pending", "confirmed", "shipped", "delivered", "cancelled", "returned"].map((s) => (
          <button key={s ?? "all"} type="button" onClick={() => router.replace(s ? `/admin/commandes?status=${s}` : "/admin/commandes")} className={cn("h-9 px-3 text-sm font-semibold", status === s ? "bg-forest text-ivory" : "border border-line-strong text-forest")}>
            {s ? STATUS_LABEL[s] : "Toutes"}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="N°, nom, téléphone, ville…" aria-label="Rechercher" className="ms-auto h-9 w-64 border border-line-strong bg-white/60 px-3 text-sm focus:border-forest focus:outline-none" />
      </div>
      {!orders ? <TableSkeleton /> : orders.length === 0 ? <Empty>Aucune commande.</Empty> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500">
              <tr><th className="px-4 py-3">N°</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Client</th><th className="px-4 py-3">Ville</th><th className="px-4 py-3">Articles</th><th className="px-4 py-3">Paiement</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Statut</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-line hover:bg-forest/[0.03]">
                  <td className="px-4 py-3 font-semibold text-forest"><Link href={`/admin/commandes/${o.id}`} className="hover:underline">{o.number}</Link></td>
                  <td className="px-4 py-3 text-ink-600">{date(o.createdAt)}</td>
                  <td className="px-4 py-3">{o.customer.name}<span className="block text-xs text-ink-500">{o.customer.phone}</span></td>
                  <td className="px-4 py-3">{o.customer.city}</td>
                  <td className="px-4 py-3 tabular-nums">{o.items}</td>
                  <td className="px-4 py-3 uppercase text-xs">{o.paymentMethod}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{mad(o.total)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function OrdersPage() {
  return <Suspense fallback={<TableSkeleton />}><Orders /></Suspense>;
}
