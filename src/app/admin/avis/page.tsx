"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Empty, PageHeader, TableSkeleton, date, useSave } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export default function Reviews() {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const list = useQuery(api.admin.content.reviews, { status });
  const moderate = useMutation(api.admin.content.moderateReview);
  const { run, busy } = useSave();
  return (
    <>
      <PageHeader title="Avis clients" subtitle="Seuls les avis authentiques et approuvés sont publiés (et seuls eux alimentent la note dans les données structurées). Aucun avis n'est jamais créé par l'équipe." />
      <div className="mb-5 flex gap-2">{(["pending", "approved", "rejected"] as const).map((s) => <button key={s} type="button" onClick={() => setStatus(s)} className={cn("h-9 px-3 text-sm font-semibold", status === s ? "bg-forest text-ivory" : "border border-line-strong")}>{{ pending: "À modérer", approved: "Publiés", rejected: "Refusés" }[s]}</button>)}</div>
      {!list ? <TableSkeleton /> : list.length === 0 ? <Empty>Aucun avis.</Empty> : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li key={r._id} className="border border-line bg-ivory p-5">
              <p className="text-champagne-800">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} <span className="text-xs text-ink-500">{r.author} · {date(r.createdAt)} {r.orderId ? "· achat vérifié" : ""}</span></p>
              <p className="mt-2 text-sm" dir={r.locale === "ar" ? "rtl" : "ltr"}>{r.text}</p>
              {status === "pending" && <div className="mt-3 flex gap-2"><Btn disabled={busy} onClick={() => run(() => moderate({ id: r._id, status: "approved" }), "Avis publié")}>Publier</Btn><Btn tone="danger" disabled={busy} onClick={() => run(() => moderate({ id: r._id, status: "rejected" }), "Avis refusé")}>Refuser</Btn></div>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
