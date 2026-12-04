"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Btn, Check, Empty, PageHeader, StatusBadge, TableSkeleton, date, useSave } from "@/components/admin/ui";

function Row({ r }: { r: { id: Id<"inventory">; sku: string; stock: number; threshold: number; updatedAt: number; productId: string; name: string; image: string; status: string } }) {
  const adjust = useMutation(api.admin.inventory.adjust);
  const { run, busy } = useSave();
  const [stock, setStock] = useState(String(r.stock));
  const [th, setTh] = useState(String(r.threshold));
  const dirty = stock !== String(r.stock) || th !== String(r.threshold);
  return (
    <tr className="border-t border-line">
      <td className="px-4 py-2.5"><Link href={`/admin/produits/${r.productId}`} className="flex items-center gap-3"><span className="relative h-12 w-10 shrink-0 bg-[#eee8dc]">{r.image && <Image src={r.image} alt="" fill sizes="40px" className="object-cover" />}</span><span className="font-medium text-forest hover:underline">{r.name}</span></Link></td>
      <td className="px-4 py-2.5 font-mono text-xs">{r.sku}</td>
      <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
      <td className="px-4 py-2.5"><input type="number" min={0} aria-label={`Stock ${r.sku}`} value={stock} onChange={(e) => setStock(e.target.value)} className={`h-9 w-24 border px-2 text-right tabular-nums ${r.stock <= r.threshold ? "border-danger/50 text-danger" : "border-line-strong"}`} /></td>
      <td className="px-4 py-2.5"><input type="number" min={0} aria-label={`Seuil ${r.sku}`} value={th} onChange={(e) => setTh(e.target.value)} className="h-9 w-20 border border-line-strong px-2 text-right tabular-nums" /></td>
      <td className="px-4 py-2.5 text-xs text-ink-500">{date(r.updatedAt)}</td>
      <td className="px-4 py-2.5 text-right">
        <div className="flex justify-end gap-1">
          {[-1, 1, 5].map((dlt) => <Btn key={dlt} tone="ghost" className="h-9 px-2" disabled={busy} onClick={() => run(() => adjust({ id: r.id, delta: dlt, reason: "ajustement rapide" }), "Stock mis à jour").then(() => setStock(String(Math.max(0, r.stock + dlt))))}>{dlt > 0 ? `+${dlt}` : dlt}</Btn>)}
          <Btn disabled={!dirty || busy} className="h-9" onClick={() => run(() => adjust({ id: r.id, stock: Number(stock), threshold: Number(th), reason: "saisie" }), "Stock mis à jour")}>OK</Btn>
        </div>
      </td>
    </tr>
  );
}

function Inventory() {
  const sp = useSearchParams();
  const [low, setLow] = useState(sp.get("low") === "1");
  const rows = useQuery(api.admin.inventory.list, { lowOnly: low });
  return (
    <>
      <PageHeader title="Inventaire" subtitle="Stock par référence (variante). Les commandes réservent le stock ; annulations et retours le restituent." actions={<Check label="Stock bas uniquement" checked={low} onChange={setLow} />} />
      {!rows ? <TableSkeleton /> : rows.length === 0 ? <Empty>Rien à afficher.</Empty> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Produit</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Seuil</th><th className="px-4 py-3">Màj</th><th className="px-4 py-3" /></tr></thead>
            <tbody>{rows.map((r) => <Row key={r.id} r={r} />)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function InventoryPage() {
  return <Suspense fallback={<TableSkeleton />}><Inventory /></Suspense>;
}
