"use client";

import { useQuery } from "convex/react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { RevenueChart } from "@/components/admin/charts";
import { Card, PageHeader, STATUS_LABEL, mad } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

function Kpi({ label, value, prev, format = (n: number) => String(n) }: { label: string; value: number; prev?: number; format?: (n: number) => string }) {
  const delta = prev !== undefined && prev > 0 ? Math.round(((value - prev) / prev) * 100) : null;
  return (
    <div className="border border-line bg-ivory p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">{label}</p>
      <p className="mt-3 text-[1.7rem] font-medium tabular-nums tracking-tight text-forest">{format(value)}</p>
      {delta !== null && (
        <p className={cn("mt-1 inline-flex items-center gap-1 text-xs font-semibold", delta >= 0 ? "text-success" : "text-danger")}>
          {delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(delta)} % vs période précédente
        </p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [now] = useState(() => Math.floor(Date.now() / 3_600_000) * 3_600_000);
  const s = useQuery(api.admin.dashboard.stats, { days, now });
  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle="Chiffre d'affaires hors commandes annulées ou retournées."
        actions={
          <div className="flex border border-line-strong">
            {[7, 30, 90].map((d) => (
              <button key={d} type="button" onClick={() => setDays(d)} aria-pressed={days === d} className={cn("h-10 px-4 text-sm font-semibold", days === d ? "bg-forest text-ivory" : "text-forest")}>
                {d} j
              </button>
            ))}
          </div>
        }
      />
      {!s ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-32" />)}</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Chiffre d'affaires" value={s.revenue} prev={s.revenuePrev} format={mad} />
            <Kpi label="Commandes" value={s.orders} prev={s.ordersPrev} />
            <Kpi label="Panier moyen" value={s.averageBasket} format={mad} />
            <Kpi label="Taux d'annulation" value={s.cancelRate} format={(n) => `${n} %`} />
          </div>
          {(s.pending > 0 || s.lowStock > 0) && (
            <div className="flex flex-wrap gap-3">
              {s.pending > 0 && <Link href="/admin/commandes?status=pending" className="inline-flex items-center gap-2 bg-champagne/25 px-4 py-2.5 text-sm font-semibold text-champagne-800"><AlertTriangle className="h-4 w-4" /> {s.pending} commande(s) à confirmer</Link>}
              {s.lowStock > 0 && <Link href="/admin/inventaire?low=1" className="inline-flex items-center gap-2 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger"><AlertTriangle className="h-4 w-4" /> {s.lowStock} référence(s) en stock bas</Link>}
            </div>
          )}
          <Card title="Chiffre d'affaires par jour">
            <RevenueChart series={s.series} />
          </Card>
          <div className="grid gap-6 xl:grid-cols-3">
            <Card title="Meilleurs produits" className="xl:col-span-2">
              {s.topProducts.length === 0 ? <p className="text-sm text-ink-500">Aucune vente sur la période.</p> : (
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-500"><th className="pb-2">Produit</th><th className="pb-2 text-right">Qté</th><th className="pb-2 text-right">CA</th></tr></thead>
                  <tbody>{s.topProducts.map((p) => <tr key={p.sku} className="border-t border-line"><td className="py-2.5">{p.name} <span className="text-xs text-ink-500">{p.sku}</span></td><td className="py-2.5 text-right tabular-nums">{p.qty}</td><td className="py-2.5 text-right tabular-nums">{mad(p.revenue)}</td></tr>)}</tbody>
                </table>
              )}
            </Card>
            <Card title="Villes">
              <ul className="space-y-3 text-sm">
                {s.cities.map((c) => {
                  const max = s.cities[0]?.orders ?? 1;
                  return (
                    <li key={c.city}>
                      <div className="flex justify-between"><span>{c.city}</span><span className="tabular-nums text-ink-500">{c.orders}</span></div>
                      <div className="mt-1 h-1.5 bg-forest/10"><div className="h-full bg-forest" style={{ width: `${(c.orders / max) * 100}%` }} /></div>
                    </li>
                  );
                })}
                {s.cities.length === 0 && <li className="text-ink-500">—</li>}
              </ul>
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-ink-500">Statuts</p>
              <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
                {Object.entries(s.statusCounts).map(([k, n]) => <li key={k} className="flex justify-between border-b border-line py-1"><span>{STATUS_LABEL[k]}</span><span className="tabular-nums">{n}</span></li>)}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
