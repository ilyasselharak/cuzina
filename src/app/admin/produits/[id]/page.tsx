"use client";

import { useMutation, useQuery } from "convex/react";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useMemo, useState } from "react";
import { api } from "../../../../../convex/_generated/api";
import { UploadButton } from "@/components/admin/upload";
import { Btn, Card, Check, L10nField, Label, PageHeader, SelectInput, TableSkeleton, TextArea, TextInput, useSave } from "@/components/admin/ui";
import { genuineDiscount } from "@/lib/money";
import { positionFromImage, frontImagePosition } from "@/lib/studio-frame";
import type { AppliancePreset, AttributeKey, Finish, Model3D, Product } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

const Viewer3D = dynamic(() => import("@/components/three/product-viewer-3d"), { ssr: false });

type Draft = Omit<Product, "id" | "demo" | "updatedAt">;

const PRESETS: AppliancePreset[] = ["fridge-french", "fridge-combi", "fridge-single", "freezer-chest", "freezer-upright", "washer", "washer-dryer", "dishwasher", "oven-builtin", "oven-countertop", "airfryer", "airfryer-dual", "kettle", "coffee", "blender", "mixer", "toaster", "ac-split", "heater-oil", "heater-fan", "water-heater", "water-heater-gas", "tv", "soundbar"];
const FINISHES: Finish[] = ["inox", "black", "white", "forest", "champagne", "graphite"];
const ATTRS: AttributeKey[] = ["capacityL", "capacityKg", "powerW", "screenIn", "places", "energyClass", "btu"];
const E = { fr: "", ar: "" };

const blank = (): Draft => ({
  slug: "", sku: "", modelRef: "", brand: "", category: "refrigerateurs", name: { ...E }, short: { ...E }, description: { ...E }, price: 0, compareAtPrice: null, stock: 0, status: "draft",
  collections: [], attributes: {}, warrantyMonths: 24, specs: [], variants: [], images: [], video: null, spin: null, model3d: null, hotspots: [], faq: [], seo: { title: { ...E }, description: { ...E }, canonical: null },
});

const TABS = ["Général", "Contenu", "Prix & stock", "Caractéristiques", "Médias", "3D", "Points clés", "SEO", "FAQ"] as const;
type Tab = (typeof TABS)[number];

export default function ProductEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = id === "nouveau";
  const existing = useQuery(api.admin.products.get, isNew ? "skip" : { id });
  if (!isNew && existing === undefined) return <TableSkeleton />;
  if (!isNew && existing === null) return <p>Produit introuvable.</p>;
  let initial = blank();
  if (existing) {
    const { id: _i, demo: _d, updatedAt: _u, ...rest } = existing;
    initial = { ...rest, seo: { title: existing.seo?.title ?? { ...E }, description: existing.seo?.description ?? { ...E }, canonical: existing.seo?.canonical ?? null } };
  }
  return <Editor key={id} id={id} isNew={isNew} initial={initial} />;
}

function Editor({ id, isNew, initial }: { id: string; isNew: boolean; initial: Draft }) {
  const router = useRouter();
  const cats = useQuery(api.admin.taxonomy.categories, {});
  const brands = useQuery(api.admin.taxonomy.brands, {});
  const save = useMutation(api.admin.products.save);
  const setStatus = useMutation(api.admin.products.setStatus);
  const { run, busy } = useSave();
  const [d, setD] = useState<Draft | null>(initial);
  const [tab, setTab] = useState<Tab>("Général");
  const [slugTouched, setSlugTouched] = useState(!isNew);


  const cat = cats?.find((c) => c.slug === d?.category);
  const issues = useMemo(() => {
    if (!d) return [];
    const out: string[] = [];
    if (!d.name.fr || !d.name.ar) out.push("Nom FR et AR requis");
    if (!d.images.length) out.push("Au moins une image");
    if (d.images.some((i) => !i.alt.fr || !i.alt.ar)) out.push("Texte ALT FR/AR manquant sur une image");
    if (d.compareAtPrice != null && !genuineDiscount(d.price, d.compareAtPrice)) out.push("Ancien prix ≤ prix : retirez-le (remise non réelle)");
    if (d.model3d && !d.dimensions) out.push("Le modèle 3D exige des dimensions");
    if (d.model3d && !d.model3d.verified) out.push("Modèle 3D non vérifié : il ne sera pas affiché");
    if (!d.seo?.description?.fr) out.push("Meta description FR vide (le résumé sera utilisé)");
    return out;
  }, [d]);

  if (!d) return <TableSkeleton />;
  const up = (patch: Partial<Draft>) => setD({ ...d, ...patch });

  const submit = async () => {
    const payload = {
      ...d,
      seo: {
        title: d.seo?.title?.fr || d.seo?.title?.ar ? d.seo.title : undefined,
        description: d.seo?.description?.fr || d.seo?.description?.ar ? d.seo.description : undefined,
        canonical: d.seo?.canonical || null,
      },
      stock: d.variants.length ? d.variants.reduce((n, v) => n + v.stock, 0) : d.stock,
    };
    const newId = await run(() => save({ id: isNew ? undefined : id, product: payload }), "Produit enregistré");
    if (newId && isNew) router.replace(`/admin/produits/${newId}`);
  };

  return (
    <>
      <Link href="/admin/produits" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-600 hover:text-forest"><ArrowLeft className="h-4 w-4" /> Produits</Link>
      <PageHeader
        title={d.name.fr || "Nouveau produit"}
        subtitle={d.sku ? `SKU ${d.sku}` : undefined}
        actions={
          <>
            {!isNew && <a href={`/fr/produit/${d.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 border border-line-strong px-4 text-sm font-semibold text-forest"><ExternalLink className="h-4 w-4" /> Voir</a>}
            {!isNew && d.status !== "archived" && <Btn tone="danger" disabled={busy} onClick={() => run(() => setStatus({ id: id as never, status: "archived" }), "Produit archivé").then(() => up({ status: "archived" }))}>Archiver</Btn>}
            <Btn disabled={busy} onClick={submit}>{busy ? "Enregistrement…" : "Enregistrer"}</Btn>
          </>
        }
      />
      {issues.length > 0 && (
        <ul className="mb-6 space-y-1 border-l-2 border-champagne bg-champagne/10 px-4 py-3 text-sm text-champagne-800">{issues.map((i) => <li key={i}>• {i}</li>)}</ul>
      )}
      <div role="tablist" className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("h-11 shrink-0 border-b-2 px-4 text-sm font-semibold", tab === t ? "border-forest text-forest" : "border-transparent text-ink-500 hover:text-forest")}>{t}</button>
        ))}
      </div>

      {tab === "Général" && (
        <Card>
          <div className="space-y-5">
            <L10nField label="Nom" value={d.name} max={160} onChange={(name) => up({ name, slug: slugTouched ? d.slug : slugify(name.fr) })} />
            <div className="grid gap-4 md:grid-cols-3">
              <TextInput label="Slug (URL)" hint={`/produit/${d.slug || "…"}`} value={d.slug} onChange={(e) => { setSlugTouched(true); up({ slug: slugify(e.target.value) }); }} />
              <TextInput label="SKU" value={d.sku} onChange={(e) => up({ sku: e.target.value.toUpperCase() })} />
              <TextInput label="Référence modèle" value={d.modelRef} onChange={(e) => up({ modelRef: e.target.value })} />
              <SelectInput label="Marque" value={d.brand} onChange={(e) => up({ brand: e.target.value })}><option value="">—</option>{brands?.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}</SelectInput>
              <SelectInput label="Catégorie" value={d.category} onChange={(e) => up({ category: e.target.value as Draft["category"] })}>{cats?.map((c) => <option key={c.slug} value={c.slug}>{c.name.fr}</option>)}</SelectInput>
              <SelectInput label="Statut" value={d.status} onChange={(e) => up({ status: e.target.value as Draft["status"] })}><option value="draft">Brouillon</option><option value="active">En ligne</option><option value="archived">Archivé</option></SelectInput>
            </div>
            <div className="flex flex-wrap gap-6">
              <Check label="Nouveauté" checked={Boolean(d.isNew)} onChange={(v) => up({ isNew: v })} />
              <Check label="Meilleure vente" checked={Boolean(d.bestSeller)} onChange={(v) => up({ bestSeller: v })} />
              <Check label="Sélection accueil" checked={Boolean(d.featured)} onChange={(v) => up({ featured: v })} />
            </div>
            <TextInput label="Collections saisonnières" hint="séparées par des virgules : ete, hiver, ramadan" value={(d.collections ?? []).join(", ")} onChange={(e) => up({ collections: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
            <div>
              <Label>Dimensions (mm) et garantie</Label>
              <div className="grid gap-3 sm:grid-cols-5">
                {(["widthMm", "heightMm", "depthMm", "weightKg"] as const).map((k) => (
                  <TextInput key={k} aria-label={k} placeholder={{ widthMm: "Largeur", heightMm: "Hauteur", depthMm: "Profondeur", weightKg: "Poids (kg)" }[k]} type="number" value={d.dimensions?.[k] ?? ""} onChange={(e) => { const v = e.target.value === "" ? undefined : Number(e.target.value); const dims = { widthMm: 0, heightMm: 0, depthMm: 0, ...d.dimensions, [k]: v }; up({ dimensions: dims.widthMm && dims.heightMm && dims.depthMm ? (dims as Draft["dimensions"]) : (dims as Draft["dimensions"]) }); }} />
                ))}
                <TextInput aria-label="Garantie" placeholder="Garantie (mois)" type="number" value={d.warrantyMonths} onChange={(e) => up({ warrantyMonths: Number(e.target.value) })} />
              </div>
              <p className="mt-2 text-xs text-ink-500">Dimensions réelles du fabricant uniquement : elles servent au schéma de dimensions et au modèle 3D.</p>
            </div>
            <div>
              <Label>Attributs filtrables {cat ? `(filtres de « ${cat.name.fr} » : ${cat.filters.join(", ") || "aucun"})` : ""}</Label>
              <div className="grid gap-3 sm:grid-cols-4">
                {ATTRS.map((k) => (
                  <TextInput key={k} placeholder={k} aria-label={k} className={cn(cat && !cat.filters.includes(k) && "opacity-50")} value={d.attributes[k] ?? ""} onChange={(e) => { const raw = e.target.value; const attributes = { ...d.attributes }; if (raw === "") delete attributes[k]; else attributes[k] = k === "energyClass" ? raw : Number(raw); up({ attributes }); }} />
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {tab === "Contenu" && (
        <Card>
          <div className="space-y-6">
            <L10nField label="Description courte" value={d.short} onChange={(short) => up({ short })} multiline rows={2} max={300} />
            <L10nField label="Description longue" value={d.description} onChange={(description) => up({ description })} multiline rows={10} />
            <p className="text-xs text-ink-500">Paragraphes séparés par une ligne vide. N&apos;indiquez que des informations vérifiées auprès du fabricant.</p>
          </div>
        </Card>
      )}

      {tab === "Prix & stock" && (
        <div className="space-y-6">
          <Card title="Prix">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextInput label="Prix (DH)" type="number" value={d.price} onChange={(e) => up({ price: Number(e.target.value) })} />
              <TextInput label="Ancien prix (DH)" hint="seulement si réellement pratiqué" type="number" value={d.compareAtPrice ?? ""} onChange={(e) => up({ compareAtPrice: e.target.value ? Number(e.target.value) : null })} />
              {!d.variants.length && <TextInput label="Stock" type="number" value={d.stock} onChange={(e) => up({ stock: Number(e.target.value) })} />}
            </div>
          </Card>
          <Card title="Variantes (finitions)" actions={<Btn tone="outline" onClick={() => up({ variants: [...d.variants, { sku: `${d.sku}-${d.variants.length + 1}`, finish: "inox", label: { fr: "Inox", ar: "ستانلس" }, priceDelta: 0, stock: 0 }] })}><Plus className="h-4 w-4" /> Ajouter</Btn>}>
            {d.variants.length === 0 ? <p className="text-sm text-ink-500">Aucune variante : le SKU principal est vendu.</p> : (
              <div className="space-y-3">
                {d.variants.map((v, i) => (
                  <div key={i} className="grid items-end gap-3 border-b border-line pb-3 md:grid-cols-[1fr_1fr_1fr_1fr_100px_100px_auto]">
                    <TextInput label="SKU" value={v.sku} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, sku: e.target.value.toUpperCase() }; up({ variants }); }} />
                    <SelectInput label="Finition" value={v.finish} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, finish: e.target.value as Finish }; up({ variants }); }}>{FINISHES.map((f) => <option key={f}>{f}</option>)}</SelectInput>
                    <TextInput label="Libellé FR" value={v.label.fr} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, label: { ...v.label, fr: e.target.value } }; up({ variants }); }} />
                    <TextInput label="Libellé AR" dir="rtl" value={v.label.ar} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, label: { ...v.label, ar: e.target.value } }; up({ variants }); }} />
                    <TextInput label="± Prix" type="number" value={v.priceDelta} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, priceDelta: Number(e.target.value) }; up({ variants }); }} />
                    <TextInput label="Stock" type="number" value={v.stock} onChange={(e) => { const variants = [...d.variants]; variants[i] = { ...v, stock: Number(e.target.value) }; up({ variants }); }} />
                    <Btn tone="ghost" aria-label="Supprimer" onClick={() => up({ variants: d.variants.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4" /></Btn>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "Caractéristiques" && (
        <Card title="Fiche technique" actions={<Btn tone="outline" onClick={() => up({ specs: [...d.specs, { group: { fr: "Général", ar: "عام" }, label: { ...E }, value: { ...E } }] })}><Plus className="h-4 w-4" /> Ligne</Btn>}>
          <div className="space-y-2">
            {d.specs.map((s, i) => (
              <div key={i} className="grid items-center gap-2 border-b border-line pb-2 lg:grid-cols-[110px_1fr_1fr_1fr_1fr_auto]">
                <input aria-label="Groupe" value={s.group.fr} onChange={(e) => { const specs = [...d.specs]; specs[i] = { ...s, group: { ...s.group, fr: e.target.value } }; up({ specs }); }} className="h-9 border border-line-strong bg-white/60 px-2 text-xs" />
                <input aria-label="Libellé FR" placeholder="Libellé FR" value={s.label.fr} onChange={(e) => { const specs = [...d.specs]; specs[i] = { ...s, label: { ...s.label, fr: e.target.value } }; up({ specs }); }} className="h-9 border border-line-strong bg-white/60 px-2 text-sm" />
                <input aria-label="Libellé AR" placeholder="التسمية" dir="rtl" value={s.label.ar} onChange={(e) => { const specs = [...d.specs]; specs[i] = { ...s, label: { ...s.label, ar: e.target.value } }; up({ specs }); }} className="h-9 border border-line-strong bg-white/60 px-2 text-sm" />
                <input aria-label="Valeur FR" placeholder="Valeur FR" value={s.value.fr} onChange={(e) => { const specs = [...d.specs]; specs[i] = { ...s, value: { ...s.value, fr: e.target.value } }; up({ specs }); }} className="h-9 border border-line-strong bg-white/60 px-2 text-sm" />
                <input aria-label="Valeur AR" placeholder="القيمة" dir="rtl" value={s.value.ar} onChange={(e) => { const specs = [...d.specs]; specs[i] = { ...s, value: { ...s.value, ar: e.target.value } }; up({ specs }); }} className="h-9 border border-line-strong bg-white/60 px-2 text-sm" />
                <Btn tone="ghost" aria-label="Supprimer" onClick={() => up({ specs: d.specs.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4" /></Btn>
              </div>
            ))}
            {d.specs.length === 0 && <p className="text-sm text-ink-500">Aucune caractéristique. Utilisez uniquement les données du fabricant.</p>}
          </div>
        </Card>
      )}

      {tab === "Médias" && (
        <div className="space-y-6">
          <Card title="Images" actions={<UploadButton accept="image/webp,image/avif,image/jpeg,image/png" multiple onUploaded={(src, f) => setD((cur) => cur && { ...cur, images: [...cur.images, { src, kind: "studio", width: 1200, height: 1500, alt: { fr: `${cur.name.fr} — ${f.name.replace(/\.[^.]+$/, "")}`, ar: cur.name.ar } }] })} label="Ajouter des images" />}>
            <ul className="space-y-3">
              {d.images.map((img, i) => (
                <li key={img.src + i} className="grid items-start gap-3 border-b border-line pb-3 md:grid-cols-[72px_1fr_1fr_140px_auto]">
                  <span className="relative block h-[90px] w-[72px] bg-[#eee8dc]"><Image src={img.src} alt="" fill sizes="72px" className="object-cover" /></span>
                  <TextInput label="ALT FR" value={img.alt.fr} onChange={(e) => { const images = [...d.images]; images[i] = { ...img, alt: { ...img.alt, fr: e.target.value } }; up({ images }); }} />
                  <TextInput label="ALT AR" dir="rtl" value={img.alt.ar} onChange={(e) => { const images = [...d.images]; images[i] = { ...img, alt: { ...img.alt, ar: e.target.value } }; up({ images }); }} />
                  <SelectInput label="Type" value={img.kind} onChange={(e) => { const images = [...d.images]; images[i] = { ...img, kind: e.target.value as typeof img.kind }; up({ images }); }}><option value="studio">Studio</option><option value="detail">Détail</option><option value="lifestyle">Situation</option><option value="dimensions">Dimensions</option></SelectInput>
                  <div className="flex gap-1 pt-6">
                    <Btn tone="ghost" aria-label="Monter" disabled={i === 0} onClick={() => { const images = [...d.images]; [images[i - 1], images[i]] = [images[i], images[i - 1]]; up({ images }); }}><ArrowUp className="h-4 w-4" /></Btn>
                    <Btn tone="ghost" aria-label="Descendre" disabled={i === d.images.length - 1} onClick={() => { const images = [...d.images]; [images[i + 1], images[i]] = [images[i], images[i + 1]]; up({ images }); }}><ArrowDown className="h-4 w-4" /></Btn>
                    <Btn tone="ghost" aria-label="Supprimer" onClick={() => up({ images: d.images.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4" /></Btn>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-500">La première image est la vue de face (studio) : elle porte les points clés sans WebGL. Format conseillé : WebP/AVIF 1200 × 1500.</p>
          </Card>
          <Card title="Vidéo produit">
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <TextInput label="URL vidéo (MP4/WebM)" value={d.video?.src ?? ""} onChange={(e) => up({ video: e.target.value ? { src: e.target.value, poster: d.video?.poster ?? d.images[0]?.src ?? "", title: d.video?.title ?? d.name } : null })} />
              <TextInput label="Image d'aperçu" value={d.video?.poster ?? ""} onChange={(e) => d.video && up({ video: { ...d.video, poster: e.target.value } })} />
              <div className="pt-6"><UploadButton accept="video/mp4,video/webm" onUploaded={(src) => up({ video: { src, poster: d.images[0]?.src ?? "", title: d.name } })} label="Vidéo" /></div>
            </div>
          </Card>
          <Card title="Séquence 360°">
            <TextArea label="Une URL d'image par ligne, dans l'ordre de rotation" rows={4} value={(d.spin ?? []).join("\n")} onChange={(e) => { const frames = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); up({ spin: frames.length ? frames : null }); }} />
            <div className="mt-3"><UploadButton accept="image/webp,image/jpeg,image/png" multiple onUploaded={(src) => setD((cur) => cur && { ...cur, spin: [...(cur.spin ?? []), src] })} label="Téléverser des vues" /></div>
          </Card>
        </div>
      )}

      {tab === "3D" && <ModelTab d={d} up={up} />}

      {tab === "Points clés" && <HotspotTab d={d} up={up} />}

      {tab === "SEO" && (
        <Card>
          <div className="space-y-5">
            <L10nField label="Titre SEO" value={d.seo?.title ?? { ...E }} max={70} onChange={(title) => up({ seo: { ...d.seo, title } })} />
            <L10nField label="Meta description" value={d.seo?.description ?? { ...E }} max={170} multiline rows={2} onChange={(description) => up({ seo: { ...d.seo, description } })} />
            <TextInput label="URL canonique" hint="laisser vide = auto-référente" value={d.seo?.canonical ?? ""} onChange={(e) => up({ seo: { ...d.seo, canonical: e.target.value || null } })} />
            <div className="border border-line bg-white p-4">
              <p className="text-xs text-ink-500">Aperçu Google</p>
              <p className="mt-2 text-[0.8rem] text-[#202124]">cuzina.ma › fr › produit › {d.slug}</p>
              <p className="text-lg text-[#1a0dab]">{d.seo?.title?.fr || `${d.name.fr} — ${d.modelRef}`}</p>
              <p className="text-sm text-[#4d5156]">{d.seo?.description?.fr || d.short.fr}</p>
            </div>
          </div>
        </Card>
      )}

      {tab === "FAQ" && (
        <Card title="Questions fréquentes" actions={<Btn tone="outline" onClick={() => up({ faq: [...d.faq, { q: { ...E }, a: { ...E } }] })}><Plus className="h-4 w-4" /> Question</Btn>}>
          <div className="space-y-6">
            {d.faq.map((f, i) => (
              <div key={i} className="space-y-3 border-b border-line pb-5">
                <L10nField label="Question" value={f.q} onChange={(q) => { const faq = [...d.faq]; faq[i] = { ...f, q }; up({ faq }); }} />
                <L10nField label="Réponse" value={f.a} multiline rows={3} onChange={(a) => { const faq = [...d.faq]; faq[i] = { ...f, a }; up({ faq }); }} />
                <Btn tone="ghost" onClick={() => up({ faq: d.faq.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4" /> Supprimer</Btn>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

function ModelTab({ d, up }: { d: Draft; up: (p: Partial<Draft>) => void }) {
  const [open, setOpen] = useState(0);
  const m = d.model3d;
  const setModel = (next: Model3D | null) => up({ model3d: next });
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
      <Card title="Modèle 3D">
        <div className="space-y-4">
          <SelectInput label="Source" value={m?.type ?? "none"} onChange={(e) => {
            const v = e.target.value;
            if (v === "none") setModel(null);
            else if (v === "procedural") setModel({ type: "procedural", preset: "fridge-single", finish: "inox", verified: false, animatedParts: [] });
            else setModel({ type: "glb", url: "", verified: false, draco: true, animatedParts: [], clips: [] });
          }}>
            <option value="none">Aucun (galerie d&apos;images uniquement)</option>
            <option value="procedural">Modèle paramétrique CUZINA</option>
            <option value="glb">Fichier GLB / GLTF</option>
          </SelectInput>
          {m?.type === "procedural" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectInput label="Gabarit" value={m.preset} onChange={(e) => setModel({ ...m, preset: e.target.value as AppliancePreset })}>{PRESETS.map((p) => <option key={p}>{p}</option>)}</SelectInput>
              <SelectInput label="Finition" value={m.finish} onChange={(e) => setModel({ ...m, finish: e.target.value as Finish })}>{FINISHES.map((p) => <option key={p}>{p}</option>)}</SelectInput>
            </div>
          )}
          {m?.type === "glb" && (
            <div className="space-y-3">
              <TextInput label="URL du modèle" value={m.url} onChange={(e) => setModel({ ...m, url: e.target.value })} />
              <UploadButton accept=".glb,.gltf,model/gltf-binary" onUploaded={(url) => setModel({ ...m, url })} label="Téléverser un GLB" />
              <Check label="Compressé Draco" checked={m.draco !== false} onChange={(v) => setModel({ ...m, draco: v })} />
              <TextInput label="Clips d'animation (portes)" hint="noms séparés par des virgules" value={(m.clips ?? []).join(", ")} onChange={(e) => setModel({ ...m, clips: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
              <p className="text-xs text-ink-500">Exportez en GLB avec Draco ou Meshopt et des textures KTX2 (gltf-transform). Le modèle est mis à l&apos;échelle sur la hauteur réelle.</p>
            </div>
          )}
          {m && (
            <>
              <fieldset>
                <Label>Pièces animées</Label>
                <div className="flex flex-wrap gap-4">
                  {(["doors", "drawer", "lid", "basket"] as const).map((p) => <Check key={p} label={p} checked={m.animatedParts.includes(p)} onChange={(v) => setModel({ ...m, animatedParts: v ? [...m.animatedParts, p] : m.animatedParts.filter((x) => x !== p) } as Model3D)} />)}
                </div>
              </fieldset>
              <div className="border border-champagne/50 bg-champagne/10 p-4">
                <Check label="Modèle vérifié : la géométrie correspond au produit réel" checked={m.verified} onChange={(v) => setModel({ ...m, verified: v } as Model3D)} />
                <p className="mt-2 text-xs text-champagne-800">Un modèle non vérifié n&apos;est jamais affiché : la boutique bascule automatiquement sur la galerie d&apos;images.</p>
              </div>
            </>
          )}
        </div>
      </Card>
      <Card title="Aperçu" actions={m?.animatedParts.length ? <Btn tone="outline" onClick={() => setOpen(open ? 0 : 1)}>{open ? "Fermer" : "Ouvrir"}</Btn> : undefined}>
        <div className="relative aspect-square bg-[#eee8dc]">
          {m && d.dimensions && (m.type === "procedural" || m.url) ? (
            <Viewer3D model={m} dims={d.dimensions} open={open} hotspots={d.hotspots} showHotspots activeHotspot={null} onHotspot={() => {}} t={(v) => v.fr} resetKey={0} />
          ) : (
            <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-ink-500">Choisissez un modèle et renseignez les dimensions pour l&apos;aperçu.</p>
          )}
        </div>
      </Card>
    </div>
  );
}

function HotspotTab({ d, up }: { d: Draft; up: (p: Partial<Draft>) => void }) {
  const front = d.images[0];
  const [sel, setSel] = useState<number | null>(null);
  const place = (e: React.MouseEvent<HTMLDivElement>) => {
    if (sel === null || !d.dimensions) return;
    const r = e.currentTarget.getBoundingClientRect();
    const imagePos: [number, number] = [Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, Math.round(((e.clientY - r.top) / r.height) * 1000) / 10];
    const hotspots = [...d.hotspots];
    hotspots[sel] = { ...hotspots[sel], imagePos, position: positionFromImage(imagePos, d.dimensions) };
    up({ hotspots });
  };
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_1fr]">
      <Card title="Placement">
        {front && d.dimensions ? (
          <div className={cn("relative aspect-[4/5] bg-[#eee8dc]", sel !== null && "cursor-crosshair")} onClick={place}>
            <Image src={front.src} alt="" fill sizes="420px" className="object-cover" />
            {d.hotspots.map((h, i) => (
              <span key={i} className={cn("absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-xs font-bold", sel === i ? "border-forest bg-champagne text-forest" : "border-forest/30 bg-ivory text-forest")} style={{ left: `${h.imagePos[0]}%`, top: `${h.imagePos[1]}%` }}>{i + 1}</span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-500">Ajoutez une image de face et les dimensions pour placer les points.</p>
        )}
        <p className="mt-3 text-xs text-ink-500">Sélectionnez un point puis cliquez sur la photo : la position 3D (face avant) est calculée automatiquement.</p>
      </Card>
      <Card title="Points clés" actions={<Btn tone="outline" onClick={() => { const imagePos: [number, number] = [50, 50]; up({ hotspots: [...d.hotspots, { id: `pt-${d.hotspots.length + 1}`, imagePos, position: d.dimensions ? positionFromImage(imagePos, d.dimensions) : [0, 0, 0], title: { ...E }, text: { ...E } }] }); setSel(d.hotspots.length); }}><Plus className="h-4 w-4" /> Point</Btn>}>
        <div className="space-y-4">
          {d.hotspots.map((h, i) => (
            <div key={i} className={cn("space-y-3 border p-4", sel === i ? "border-forest" : "border-line")} onClick={() => setSel(i)}>
              <div className="flex items-center justify-between text-sm font-semibold text-forest">
                <span>Point {i + 1} · image {h.imagePos.join(" / ")} % · 3D [{h.position.map((n) => n.toFixed(2)).join(", ")}]</span>
                <Btn tone="ghost" aria-label="Supprimer" onClick={(e) => { e.stopPropagation(); up({ hotspots: d.hotspots.filter((_, k) => k !== i) }); setSel(null); }}><Trash2 className="h-4 w-4" /></Btn>
              </div>
              <L10nField label="Titre" value={h.title} onChange={(title) => { const hotspots = [...d.hotspots]; hotspots[i] = { ...h, title }; up({ hotspots }); }} />
              <L10nField label="Texte" value={h.text} multiline rows={2} onChange={(text) => { const hotspots = [...d.hotspots]; hotspots[i] = { ...h, text }; up({ hotspots }); }} />
            </div>
          ))}
          {d.hotspots.length === 0 && <p className="text-sm text-ink-500">Aucun point clé.</p>}
          {d.dimensions && d.hotspots.length > 0 && <p className="text-xs text-ink-500">Contrôle : le point 1 retombe à {frontImagePosition(d.hotspots[0].position, d.dimensions).join(" / ")} % sur la photo.</p>}
        </div>
      </Card>
    </div>
  );
}
