"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Card, PageHeader, TableSkeleton, date, useSave } from "@/components/admin/ui";

const ROLES = { admin: "Administrateur — tout, y compris rôles et paramètres", manager: "Responsable — commandes, catalogue, stock, clients, promotions, livraison, contenus", editor: "Éditeur — fiches produits, contenus, médias, SEO, avis", customer: "Client — aucun accès" } as const;

export default function Users() {
  const [q, setQ] = useState("");
  const users = useQuery(api.admin.system.users, { q: q || undefined });
  const setRole = useMutation(api.admin.system.setRole);
  const { run, busy } = useSave();
  return (
    <>
      <PageHeader title="Utilisateurs & rôles" subtitle="Changer un rôle déconnecte l'utilisateur pour appliquer immédiatement ses nouveaux droits." actions={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom ou e-mail" aria-label="Rechercher" className="h-10 w-64 border border-line-strong bg-white/60 px-3 text-sm" />} />
      <Card className="mb-6"><ul className="grid gap-2 text-sm sm:grid-cols-2">{Object.entries(ROLES).map(([k, v]) => <li key={k}><strong className="font-mono">{k}</strong> · {v}</li>)}</ul></Card>
      {!users ? <TableSkeleton /> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Utilisateur</th><th className="px-4 py-3">Créé</th><th className="px-4 py-3">Rôle</th></tr></thead>
            <tbody>
              {(users as { id: string; name: string; email: string; role: string; createdAt: number }[]).map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <td className="px-4 py-3"><span className="font-medium text-forest">{u.name}</span><span className="block text-xs text-ink-500">{u.email}</span></td>
                  <td className="px-4 py-3 text-ink-600">{date(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select aria-label={`Rôle de ${u.name}`} disabled={busy} value={u.role} onChange={(e) => run(() => setRole({ userId: u.id, role: e.target.value as keyof typeof ROLES }), "Rôle mis à jour", { refresh: false })} className="h-9 border border-line-strong bg-white/60 px-2">
                      {Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
