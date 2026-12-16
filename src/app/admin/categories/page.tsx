"use client";

import { useMutation, useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { Btn, Card, Check, L10nField, PageHeader, TableSkeleton, TextArea, TextInput, useSave } from "@/components/admin/ui";
import { slugify } from "@/lib/utils";

const E = { fr: "", ar: "" };
type CatDraft = Omit<Doc<"categories">, "_id" | "_creationTime"> & { id?: Doc<"categories">["_id"] };
type BrandDraft = Omit<Doc<"brands">, "_id" | "_creationTime" | "demo"> & { id?: Doc<"brands">["_id"] };

export default function Taxonomy() {
  const cats = useQuery(api.admin.taxonomy.categories, {});
  const brands = useQuery(api.admin.taxonomy.brands, {});
  const saveCat = useMutation(api.admin.taxonomy.saveCategory);
  const saveBrand = useMutation(api.admin.taxonomy.saveBrand);
  const { run, busy } = useSave();
  const [cat, setCat] = useState<CatDraft | null>(null);
  const [brand, setBrand] = useState<BrandDraft | null>(null);
  if (!cats || !brands) return <TableSkeleton />;
  return (
    <>
      <PageHeader title="Catégories & marques" subtitle="Les synonymes alimentent la recherche (français, arabe, darija)." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Catégories" actions={<Btn tone="outline" onClick={() => setCat({ slug: "", name: { ...E }, tagline: { ...E }, description: { ...E }, synonyms: [], image: "", filters: [], order: cats.length + 1, active: true })}><Plus className="h-4 w-4" /> Ajouter</Btn>}>
          <ul className="divide-y divide-line text-sm">
            {cats.map((c) => (
              <li key={c._id} className="flex items-center justify-between py-2.5">
                <button type="button" className="text-left font-medium text-forest hover:underline" onClick={() => setCat({ id: c._id, slug: c.slug, name: c.name, tagline: c.tagline, description: c.description, guide: c.guide, synonyms: c.synonyms, image: c.image, filters: c.filters, order: c.order, active: c.active })}>{c.name.fr} <span className="text-ink-500" dir="rtl">· {c.name.ar}</span></button>
                <span className="text-xs text-ink-500">{c.productCount} produits{!c.active && " · masquée"}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Marques" actions={<Btn tone="outline" onClick={() => setBrand({ slug: "", name: "", origin: { ...E }, description: { ...E }, active: true })}><Plus className="h-4 w-4" /> Ajouter</Btn>}>
          <ul className="divide-y divide-line text-sm">
            {brands.map((b) => (
              <li key={b._id} className="flex items-center justify-between py-2.5">
                <button type="button" className="font-medium text-forest hover:underline" onClick={() => setBrand({ id: b._id, slug: b.slug, name: b.name, origin: b.origin, description: b.description, logo: b.logo, active: b.active })}>{b.name}{b.demo && <span className="ms-2 text-[0.65rem] font-bold uppercase text-champagne-800">démo</span>}</button>
                <span className="text-xs text-ink-500">{b.productCount} produits</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {cat && (
        <Card title={cat.id ? `Modifier « ${cat.name.fr} »` : "Nouvelle catégorie"} className="mt-6">
          <div className="space-y-4">
            <L10nField label="Nom" value={cat.name} onChange={(name) => setCat({ ...cat, name, slug: cat.id ? cat.slug : slugify(name.fr) })} />
            <L10nField label="Accroche" value={cat.tagline} onChange={(tagline) => setCat({ ...cat, tagline })} />
            <L10nField label="Description (SEO)" value={cat.description} multiline onChange={(description) => setCat({ ...cat, description })} />
            <L10nField label="Conseils d'achat (texte sous les produits ; « ## » pour un titre)" value={cat.guide ?? { ...E }} multiline onChange={(guide) => setCat({ ...cat, guide })} />
            <div className="grid gap-4 sm:grid-cols-3">
              <TextInput label="Slug" value={cat.slug} onChange={(e) => setCat({ ...cat, slug: slugify(e.target.value) })} />
              <TextInput label="Image" value={cat.image} onChange={(e) => setCat({ ...cat, image: e.target.value })} />
              <TextInput label="Ordre" type="number" value={cat.order} onChange={(e) => setCat({ ...cat, order: Number(e.target.value) })} />
            </div>
            <TextInput label="Filtres" hint="capacityL, capacityKg, powerW, screenIn, places, energyClass, btu" value={cat.filters.join(", ")} onChange={(e) => setCat({ ...cat, filters: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
            <TextArea label="Synonymes de recherche (FR / AR / darija), séparés par des virgules" rows={3} value={cat.synonyms.join(", ")} onChange={(e) => setCat({ ...cat, synonyms: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
            <Check label="Visible sur la boutique" checked={cat.active} onChange={(active) => setCat({ ...cat, active })} />
            <div className="flex gap-2"><Btn disabled={busy} onClick={() => run(() => saveCat(cat)).then((r) => r && setCat(null))}>Enregistrer</Btn><Btn tone="ghost" onClick={() => setCat(null)}>Annuler</Btn></div>
          </div>
        </Card>
      )}
      {brand && (
        <Card title={brand.id ? `Modifier « ${brand.name} »` : "Nouvelle marque"} className="mt-6">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextInput label="Nom" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value, slug: brand.id ? brand.slug : slugify(e.target.value) })} />
              <TextInput label="Slug" value={brand.slug} onChange={(e) => setBrand({ ...brand, slug: slugify(e.target.value) })} />
              <TextInput label="Logo (URL)" value={brand.logo ?? ""} onChange={(e) => setBrand({ ...brand, logo: e.target.value || undefined })} />
            </div>
            <L10nField label="Origine" value={brand.origin} onChange={(origin) => setBrand({ ...brand, origin })} />
            <L10nField label="Description" value={brand.description} multiline onChange={(description) => setBrand({ ...brand, description })} />
            <Check label="Active" checked={brand.active} onChange={(active) => setBrand({ ...brand, active })} />
            <div className="flex gap-2"><Btn disabled={busy} onClick={() => run(() => saveBrand(brand)).then((r) => r && setBrand(null))}>Enregistrer</Btn><Btn tone="ghost" onClick={() => setBrand(null)}>Annuler</Btn></div>
          </div>
        </Card>
      )}
    </>
  );
}
