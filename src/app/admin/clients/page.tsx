"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Btn, Card, Empty, PageHeader, StatusBadge, TableSkeleton, TextArea, date, mad, useSave } from "@/components/admin/ui";

export default function Customers() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Id<"customers"> | null>(null);
  const list = useQuery(api.admin.customers.list, { q: q || undefined });
  const detail = useQuery(api.admin.customers.get, sel ? { id: sel } : "skip");
  const setNote = useMutation(api.admin.customers.setNote);
  const { run, busy } = useSave();
  const [note, setNoteText] = useState("");
  return (
    <>
      <PageHeader title="Clients" subtitle="Créés automatiquement à la première commande (identifiés par téléphone)." actions={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, téléphone, ville" aria-label="Rechercher" className="h-10 w-64 border border-line-strong bg-white/60 px-3 text-sm" />} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {!list ? <TableSkeleton /> : list.length === 0 ? <Empty>Aucun client pour l&apos;instant.</Empty> : (
          <div className="overflow-x-auto border border-line bg-ivory">
            <table className="w-full text-sm">
              <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Client</th><th className="px-4 py-3">Ville</th><th className="px-4 py-3 text-right">Commandes</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Dernière</th></tr></thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c._id} onClick={() => { setSel(c._id); setNoteText(c.note ?? ""); }} className={`cursor-pointer border-t border-line hover:bg-forest/[0.03] ${sel === c._id ? "bg-forest/[0.05]" : ""}`}>
                    <td className="px-4 py-3"><span className="font-medium text-forest">{c.name}</span><span className="block text-xs text-ink-500">{c.phone}</span></td>
                    <td className="px-4 py-3">{c.city}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.orders}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{mad(c.totalSpent)}</td>
                    <td className="px-4 py-3 text-ink-600">{date(c.lastOrderAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div>
          {detail ? (
            <Card title={detail.name}>
              <p className="text-sm">{detail.phone} · {detail.city}</p>
              <p className="mt-1 text-sm text-ink-600">{detail.address}</p>
              <ul className="mt-5 divide-y divide-line text-sm">
                {detail.orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between py-2"><Link href={`/admin/commandes/${o.id}`} className="font-semibold text-forest hover:underline">{o.number}</Link><StatusBadge status={o.status} /><span className="tabular-nums">{mad(o.total)}</span></li>
                ))}
              </ul>
              <TextArea className="mt-5" label="Note interne" rows={3} value={note} onChange={(e) => setNoteText(e.target.value)} />
              <Btn className="mt-3" disabled={busy} onClick={() => run(() => setNote({ id: detail._id, note }), "Note enregistrée", { refresh: false })}>Enregistrer la note</Btn>
            </Card>
          ) : (
            <Empty>Sélectionnez un client.</Empty>
          )}
        </div>
      </div>
    </>
  );
}
