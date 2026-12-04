"use client";

import { useMutation, useQuery } from "convex/react";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Card, Check, L10nField, PageHeader, SelectInput, TableSkeleton, TextInput, useSave } from "@/components/admin/ui";

const E = { fr: "", ar: "" };

export default function Seo() {
  const data = useQuery(api.admin.content.seo, {});
  const saveSeo = useMutation(api.admin.content.saveSeo);
  const saveRedirect = useMutation(api.admin.content.saveRedirect);
  const removeRedirect = useMutation(api.admin.content.removeRedirect);
  const { run, busy } = useSave();
  const [meta, setMeta] = useState({ path: "/", title: { ...E }, description: { ...E }, noindex: false });
  const [red, setRed] = useState({ from: "", to: "", statusCode: 301 as 301 | 302 | 308 });
  if (!data) return <TableSkeleton />;
  return (
    <>
      <PageHeader title="SEO" subtitle="Les pages produits, catégories et guides génèrent titres, canoniques, hreflang ar-MA/fr-MA et données structurées automatiquement." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Métadonnées par chemin">
          <div className="space-y-4">
            <TextInput label="Chemin (sans /fr)" value={meta.path} onChange={(e) => setMeta({ ...meta, path: e.target.value })} />
            <L10nField label="Titre" value={meta.title} max={70} onChange={(title) => setMeta({ ...meta, title })} />
            <L10nField label="Description" value={meta.description} max={170} multiline rows={2} onChange={(description) => setMeta({ ...meta, description })} />
            <Check label="noindex" checked={meta.noindex} onChange={(noindex) => setMeta({ ...meta, noindex })} />
            <Btn disabled={busy} onClick={() => run(() => saveSeo({ ...meta, id: data.meta.find((m) => m.path === meta.path)?._id }))}>Enregistrer</Btn>
          </div>
          <ul className="mt-6 divide-y divide-line text-sm">
            {data.meta.map((m) => <li key={m._id} className="py-2"><button type="button" className="font-mono text-forest hover:underline" onClick={() => setMeta({ path: m.path, title: m.title ?? { ...E }, description: m.description ?? { ...E }, noindex: m.noindex })}>{m.path}</button> {m.noindex && <span className="text-xs text-danger">noindex</span>}</li>)}
          </ul>
        </Card>
        <Card title="Redirections">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px_auto] sm:items-end">
            <TextInput label="De" placeholder="/ancienne-url" value={red.from} onChange={(e) => setRed({ ...red, from: e.target.value })} />
            <TextInput label="Vers" placeholder="/produit/…" value={red.to} onChange={(e) => setRed({ ...red, to: e.target.value })} />
            <SelectInput label="Code" value={red.statusCode} onChange={(e) => setRed({ ...red, statusCode: Number(e.target.value) as 301 })}><option value={301}>301</option><option value={308}>308</option><option value={302}>302</option></SelectInput>
            <Btn disabled={busy} onClick={() => run(() => saveRedirect(red), "Redirection ajoutée").then((r) => r && setRed({ from: "", to: "", statusCode: 301 }))}>Ajouter</Btn>
          </div>
          <ul className="mt-6 divide-y divide-line text-sm">
            {data.redirects.map((r) => (
              <li key={r._id} className="flex items-center justify-between py-2 font-mono text-xs"><span>{r.from} → {r.to} ({r.statusCode})</span><Btn tone="ghost" aria-label="Supprimer" onClick={() => run(() => removeRedirect({ id: r._id }), "Supprimée")}><Trash2 className="h-4 w-4" /></Btn></li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-500">Appliquées par le proxy (cache 60 s). Plan du site : <a href="/sitemap.xml" className="underline">/sitemap.xml</a> · <a href="/robots.txt" className="underline">/robots.txt</a></p>
        </Card>
      </div>
    </>
  );
}
