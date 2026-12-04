"use client";

import { useMutation, useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { Btn, Card, Check, Empty, PageHeader, SelectInput, TableSkeleton, TextInput, mad, useSave } from "@/components/admin/ui";

type Draft = Omit<Doc<"coupons">, "_id" | "_creationTime" | "uses"> & { id?: Doc<"coupons">["_id"] };
const toInput = (t?: number) => (t ? new Date(t).toISOString().slice(0, 10) : "");

export default function Promotions() {
  const list = useQuery(api.admin.promotions.list, {});
  const save = useMutation(api.admin.promotions.save);
  const remove = useMutation(api.admin.promotions.remove);
  const { run, busy } = useSave();
  const [d, setD] = useState<Draft | null>(null);
  return (
    <>
      <PageHeader title="Promotions" subtitle="Codes promo. Les remises produit se gèrent via l'ancien prix (uniquement s'il a été réellement pratiqué)." actions={<Btn onClick={() => setD({ code: "", type: "percent", value: 10, minSubtotal: 0, active: true, label: "" })}><Plus className="h-4 w-4" /> Nouveau code</Btn>} />
      {d && (
        <Card title={d.id ? `Modifier ${d.code}` : "Nouveau code"} className="mb-6">
          <div className="grid gap-4 md:grid-cols-4">
            <TextInput label="Code" value={d.code} onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase() })} />
            <SelectInput label="Type" value={d.type} onChange={(e) => setD({ ...d, type: e.target.value as Draft["type"] })}><option value="percent">Pourcentage</option><option value="fixed">Montant fixe (DH)</option></SelectInput>
            <TextInput label="Valeur" type="number" value={d.value} onChange={(e) => setD({ ...d, value: Number(e.target.value) })} />
            <TextInput label="Panier minimum (DH)" type="number" value={d.minSubtotal} onChange={(e) => setD({ ...d, minSubtotal: Number(e.target.value) })} />
            <TextInput label="Début" type="date" value={toInput(d.startsAt)} onChange={(e) => setD({ ...d, startsAt: e.target.value ? Date.parse(e.target.value) : undefined })} />
            <TextInput label="Fin" type="date" value={toInput(d.endsAt)} onChange={(e) => setD({ ...d, endsAt: e.target.value ? Date.parse(e.target.value) + 86_399_000 : undefined })} />
            <TextInput label="Utilisations max." type="number" value={d.maxUses ?? ""} onChange={(e) => setD({ ...d, maxUses: e.target.value ? Number(e.target.value) : undefined })} />
            <TextInput label="Libellé" value={d.label ?? ""} onChange={(e) => setD({ ...d, label: e.target.value })} />
          </div>
          <div className="mt-4 flex items-center gap-4"><Check label="Actif" checked={d.active} onChange={(active) => setD({ ...d, active })} /><Btn disabled={busy} onClick={() => run(() => save(d), "Code enregistré", { refresh: false }).then((r) => r && setD(null))}>Enregistrer</Btn><Btn tone="ghost" onClick={() => setD(null)}>Annuler</Btn></div>
        </Card>
      )}
      {!list ? <TableSkeleton /> : list.length === 0 ? <Empty>Aucun code promo.</Empty> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Remise</th><th className="px-4 py-3">Minimum</th><th className="px-4 py-3">Utilisations</th><th className="px-4 py-3">État</th><th /></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id} className="border-t border-line">
                  <td className="px-4 py-3"><button type="button" className="font-mono font-semibold text-forest hover:underline" onClick={() => { const { _id, _creationTime, uses, ...rest } = c; setD({ ...rest, id: _id }); }}>{c.code}</button><span className="block text-xs text-ink-500">{c.label}</span></td>
                  <td className="px-4 py-3">{c.type === "percent" ? `${c.value} %` : mad(c.value)}</td>
                  <td className="px-4 py-3">{mad(c.minSubtotal)}</td>
                  <td className="px-4 py-3 tabular-nums">{c.uses}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                  <td className="px-4 py-3">{c.active ? "Actif" : "Inactif"}</td>
                  <td className="px-4 py-3 text-right"><Btn tone="ghost" aria-label="Supprimer" onClick={() => confirm(`Supprimer ${c.code} ?`) && run(() => remove({ id: c._id }), "Code supprimé", { refresh: false })}><Trash2 className="h-4 w-4" /></Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
