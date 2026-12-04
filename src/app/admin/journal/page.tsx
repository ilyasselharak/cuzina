"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Empty, PageHeader, TableSkeleton, date } from "@/components/admin/ui";

export default function Audit() {
  const logs = useQuery(api.admin.system.auditLog, {});
  return (
    <>
      <PageHeader title="Journal d'audit" subtitle="Toutes les opérations d'administration (300 dernières)." />
      {!logs ? <TableSkeleton /> : logs.length === 0 ? <Empty>Aucune opération.</Empty> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Auteur</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Objet</th><th className="px-4 py-3">Détails</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id} className="border-t border-line align-top">
                  <td className="whitespace-nowrap px-4 py-2.5 text-ink-600">{date(l.at)}</td>
                  <td className="px-4 py-2.5">{l.actorEmail}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{l.action}</td>
                  <td className="px-4 py-2.5 text-xs">{l.entity} {l.entityId}</td>
                  <td className="max-w-md truncate px-4 py-2.5 font-mono text-xs text-ink-500" title={l.details}>{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
