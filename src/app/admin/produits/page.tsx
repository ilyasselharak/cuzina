"use client";

import { useMutation, useQuery } from "convex/react";
import { Copy, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Empty, PageHeader, StatusBadge, TableSkeleton, mad, useSave } from "@/components/admin/ui";

export default function Products() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const cats = useQuery(api.admin.taxonomy.categories, {});
  const rows = useQuery(api.admin.products.list, { q: q || undefined, status: status || undefined, category: category || undefined });
  const duplicate = useMutation(api.admin.products.duplicate);
  const { run } = useSave();
  return (
    <>
      <PageHeader title="Produits" subtitle={rows ? `${rows.length} produit(s)` : undefined} actions={<Link href="/admin/produits/nouveau" className="inline-flex h-10 items-center gap-2 bg-forest px-4 text-sm font-semibold text-ivory"><Plus className="h-4 w-4" /> Nouveau produit</Link>} />
      <div className="mb-5 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, SKU, référence…" aria-label="Rechercher" className="h-10 w-72 border border-line-strong bg-white/60 px-3 text-sm" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut" className="h-10 border border-line-strong bg-white/60 px-3 text-sm"><option value="">Tous statuts</option><option value="active">En ligne</option><option value="draft">Brouillon</option><option value="archived">Archivé</option></select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Catégorie" className="h-10 border border-line-strong bg-white/60 px-3 text-sm"><option value="">Toutes catégories</option>{cats?.map((c) => <option key={c.slug} value={c.slug}>{c.name.fr}</option>)}</select>
      </div>
      {!rows ? <TableSkeleton /> : rows.length === 0 ? <Empty>Aucun produit.</Empty> : (
        <div className="overflow-x-auto border border-line bg-ivory">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-ivory-200 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Produit</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Catégorie</th><th className="px-4 py-3 text-right">Prix</th><th className="px-4 py-3 text-right">Stock</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3" /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-line hover:bg-forest/[0.03]">
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3">
                      <span className="relative h-12 w-10 shrink-0 bg-[#eee8dc]">{p.images[0] && <Image src={p.images[0].src} alt="" fill sizes="40px" className="object-cover" />}</span>
                      <span className="font-medium text-forest hover:underline">{p.name.fr}{p.demo && <span className="ms-2 text-[0.65rem] font-bold uppercase text-champagne-800">démo</span>}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-2.5">{cats?.find((c) => c.slug === p.category)?.name.fr ?? p.category}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{mad(p.price)}{p.compareAtPrice ? <span className="block text-xs text-ink-500 line-through">{mad(p.compareAtPrice)}</span> : null}</td>
                  <td className={`px-4 py-2.5 text-right tabular-nums ${p.stock <= 3 ? "font-semibold text-danger" : ""}`}>{p.stock}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-2.5 text-right">
                    <button type="button" title="Dupliquer" aria-label="Dupliquer" onClick={async () => { const id = await run(() => duplicate({ id: p.id as Id<"products"> }), "Copie créée (brouillon)"); if (id) router.push(`/admin/produits/${id}`); }} className="grid h-8 w-8 place-items-center text-ink-500 hover:text-forest"><Copy className="h-4 w-4" /></button>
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
