"use client";

import { useMutation, useQuery } from "convex/react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { Btn, Card, Check, L10nField, PageHeader, TableSkeleton, TextInput, mad, useSave } from "@/components/admin/ui";

type Draft = Omit<Doc<"deliveryZones">, "_id" | "_creationTime"> & { id?: Doc<"deliveryZones">["_id"] };

export default function Delivery() {
  const zones = useQuery(api.admin.delivery.list, {});
  const save = useMutation(api.admin.delivery.save);
  const { run, busy } = useSave();
  const [d, setD] = useState<Draft | null>(null);
  if (!zones) return <TableSkeleton />;
  return (
    <>
      <PageHeader title="Livraison & paiement" subtitle="Frais par ville, livraison offerte au-delà d'un montant, paiement à la livraison par ville." actions={<Btn onClick={() => setD({ zoneId: "", city: { fr: "", ar: "" }, fee: 49, freeFrom: null, days: { fr: "48 h", ar: "48 ساعة" }, cod: true, active: true, order: zones.length })}><Plus className="h-4 w-4" /> Ville</Btn>} />
      <p className="mb-6 text-sm text-ink-600">Les moyens de paiement globaux (paiement à la livraison, virement, WhatsApp) se règlent dans <Link href="/admin/parametres" className="font-semibold text-forest underline">Paramètres</Link>.</p>
      {d && (
        <Card title={d.id ? `Modifier ${d.city.fr}` : "Nouvelle ville"} className="mb-6">
          <div className="space-y-4">
            <L10nField label="Ville" value={d.city} onChange={(city) => setD({ ...d, city })} />
            <L10nField label="Délai" value={d.days} onChange={(days) => setD({ ...d, days })} />
            <div className="grid gap-4 sm:grid-cols-4">
              <TextInput label="Identifiant" value={d.zoneId} onChange={(e) => setD({ ...d, zoneId: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} />
              <TextInput label="Frais (DH)" type="number" value={d.fee} onChange={(e) => setD({ ...d, fee: Number(e.target.value) })} />
              <TextInput label="Offerte dès (DH)" type="number" value={d.freeFrom ?? ""} onChange={(e) => setD({ ...d, freeFrom: e.target.value ? Number(e.target.value) : null })} />
              <TextInput label="Ordre" type="number" value={d.order} onChange={(e) => setD({ ...d, order: Number(e.target.value) })} />
            </div>
            <div className="flex flex-wrap items-center gap-6"><Check label="Paiement à la livraison" checked={d.cod} onChange={(cod) => setD({ ...d, cod })} /><Check label="Active" checked={d.active} onChange={(active) => setD({ ...d, active })} /></div>
            <div className="flex gap-2"><Btn disabled={busy} onClick={() => run(() => save(d)).then((r) => r && setD(null))}>Enregistrer</Btn><Btn tone="ghost" onClick={() => setD(null)}>Annuler</Btn></div>
          </div>
        </Card>
      )}
      <div className="overflow-x-auto border border-line bg-ivory">
        <table className="w-full text-sm">
          <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Ville</th><th className="px-4 py-3">Frais</th><th className="px-4 py-3">Offerte dès</th><th className="px-4 py-3">Délai</th><th className="px-4 py-3">COD</th><th className="px-4 py-3">État</th></tr></thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z._id} className="border-t border-line">
                <td className="px-4 py-3"><button type="button" className="font-medium text-forest hover:underline" onClick={() => { const { _id, _creationTime, ...rest } = z; setD({ ...rest, freeFrom: rest.freeFrom ?? null, id: _id }); }}>{z.city.fr}</button> <span className="text-ink-500" dir="rtl">{z.city.ar}</span></td>
                <td className="px-4 py-3 tabular-nums">{z.fee ? mad(z.fee) : "Offerte"}</td>
                <td className="px-4 py-3 tabular-nums">{z.freeFrom ? mad(z.freeFrom) : "—"}</td>
                <td className="px-4 py-3">{z.days.fr}</td>
                <td className="px-4 py-3">{z.cod ? "✓" : "—"}</td>
                <td className="px-4 py-3">{z.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
