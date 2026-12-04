"use client";

import { useMutation, useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { Btn, Card, L10nField, PageHeader, SelectInput, StatusBadge, TableSkeleton, TextInput, useSave } from "@/components/admin/ui";
import { slugify } from "@/lib/utils";

type Draft = Omit<Doc<"posts">, "_id" | "_creationTime" | "updatedAt"> & { id?: Doc<"posts">["_id"] };
const E = { fr: "", ar: "" };

export default function Blog() {
  const posts = useQuery(api.admin.content.posts, {});
  const cats = useQuery(api.admin.taxonomy.categories, {});
  const save = useMutation(api.admin.content.savePost);
  const { run, busy } = useSave();
  const [d, setD] = useState<Draft | null>(null);
  if (!posts) return <TableSkeleton />;
  return (
    <>
      <PageHeader title="Blog & guides d'achat" subtitle="Contenus SEO en français et en arabe. Titres « ## » pour les intertitres." actions={<Btn onClick={() => setD({ slug: "", title: { ...E }, excerpt: { ...E }, cover: "", category: null, readingMinutes: 4, body: { ...E }, publishedAt: Date.now(), status: "draft" })}><Plus className="h-4 w-4" /> Article</Btn>} />
      {d ? (
        <Card title={d.id ? "Modifier l'article" : "Nouvel article"}>
          <div className="space-y-4">
            <L10nField label="Titre" value={d.title} max={90} onChange={(title) => setD({ ...d, title, slug: d.id ? d.slug : slugify(title.fr) })} />
            <L10nField label="Chapô" value={d.excerpt} max={200} multiline rows={2} onChange={(excerpt) => setD({ ...d, excerpt })} />
            <div className="grid gap-4 sm:grid-cols-5">
              <TextInput label="Slug" value={d.slug} onChange={(e) => setD({ ...d, slug: slugify(e.target.value) })} />
              <TextInput label="Image de couverture" value={d.cover} onChange={(e) => setD({ ...d, cover: e.target.value })} />
              <SelectInput label="Catégorie liée" value={d.category ?? ""} onChange={(e) => setD({ ...d, category: e.target.value || null })}><option value="">—</option>{cats?.map((c) => <option key={c.slug} value={c.slug}>{c.name.fr}</option>)}</SelectInput>
              <TextInput label="Lecture (min)" type="number" value={d.readingMinutes} onChange={(e) => setD({ ...d, readingMinutes: Number(e.target.value) })} />
              <SelectInput label="Statut" value={d.status} onChange={(e) => setD({ ...d, status: e.target.value as Draft["status"] })}><option value="draft">Brouillon</option><option value="published">Publié</option></SelectInput>
            </div>
            <L10nField label="Contenu" value={d.body} multiline rows={16} onChange={(body) => setD({ ...d, body })} />
            <div className="flex gap-2"><Btn disabled={busy} onClick={() => run(() => save(d), "Article enregistré").then((r) => r && setD(null))}>Enregistrer</Btn><Btn tone="ghost" onClick={() => setD(null)}>Annuler</Btn></div>
          </div>
        </Card>
      ) : (
        <ul className="divide-y divide-line border border-line bg-ivory">
          {posts.map((p) => (
            <li key={p._id} className="flex items-center justify-between gap-4 px-5 py-4">
              <button type="button" className="text-left" onClick={() => { const { _id, _creationTime, updatedAt, ...rest } = p; setD({ ...rest, id: _id }); }}>
                <span className="font-medium text-forest hover:underline">{p.title.fr}</span>
                <span className="block text-sm text-ink-500" dir="rtl">{p.title.ar}</span>
              </button>
              <StatusBadge status={p.status === "published" ? "active" : "draft"} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
