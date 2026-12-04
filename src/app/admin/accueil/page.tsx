"use client";

import { useMutation, useQuery } from "convex/react";
import { ArrowDown, ArrowUp, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Card, PageHeader, SelectInput, TableSkeleton, useSave } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const NAMES: Record<string, string> = {
  hero: "Héro cinématique 3D", categories: "Showroom des catégories", featured: "Sélection", story: "Expérience produit (360°)", kitchen: "Cuisine interactive",
  bestsellers: "Meilleures ventes", collections: "Collections saisonnières", new: "Nouveautés", brands: "Marques", offers: "Offres", guides: "Guides d'achat", services: "Livraison & garantie", newsletter: "Newsletter",
};
const SLOTS = ["fridge", "oven", "dishwasher", "kettle", "airfryer", "mixer"] as const;
const SLOT_LABEL: Record<string, string> = { fridge: "Réfrigérateur", oven: "Four", dishwasher: "Lave-vaisselle", kettle: "Bouilloire", airfryer: "Air fryer", mixer: "Robot" };

type Section = { key: string; enabled: boolean; order: number; items?: string[] };

export default function HomeEditor() {
  const rows = useQuery(api.admin.content.homeSections, {});
  const products = useQuery(api.admin.products.list, { status: "active" });
  if (!rows || !products) return <TableSkeleton />;
  return <Editor initial={rows.map(({ key, enabled, order, items }) => ({ key, enabled, order, items }))} products={products} />;
}

function Editor({ initial, products }: { initial: Section[]; products: { slug: string; name: { fr: string } }[] }) {
  const save = useMutation(api.admin.content.saveHomeSections);
  const { run, busy } = useSave();
  const [sections, setSections] = useState<Section[]>(initial);
  const frame = useRef<HTMLIFrameElement>(null);
  const move = (i: number, d: number) => {
    const next = [...sections];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setSections(next.map((s, k) => ({ ...s, order: k + 1 })));
  };
  const kitchen = sections.find((s) => s.key === "kitchen");
  const slotMap = Object.fromEntries((kitchen?.items ?? []).map((x) => x.split(":")));
  const setSlot = (slot: string, slug: string) => {
    const items = Object.entries({ ...slotMap, [slot]: slug }).filter(([, v]) => v).map(([k, v]) => `${k}:${v}`);
    setSections(sections.map((s) => (s.key === "kitchen" ? { ...s, items } : s)));
  };
  return (
    <>
      <PageHeader
        title="Page d'accueil"
        subtitle="Ordre, visibilité des sections et produits de la cuisine interactive. Aperçu en direct après enregistrement."
        actions={<Btn disabled={busy} onClick={() => run(() => save({ sections }), "Page d'accueil publiée").then(() => frame.current?.contentWindow?.location.reload())}>Publier</Btn>}
      />
      <div className="grid gap-6 2xl:grid-cols-[440px_1fr]">
        <div className="space-y-6">
          <Card title="Sections">
            <ol className="space-y-1.5">
              {sections.map((s, i) => (
                <li key={s.key} className={cn("flex items-center gap-2 border px-3 py-2 text-sm", s.enabled ? "border-line bg-white/50" : "border-dashed border-line text-ink-500")}>
                  <span className="w-6 text-xs tabular-nums text-ink-500">{i + 1}</span>
                  <span className="flex-1 font-medium">{NAMES[s.key] ?? s.key}</span>
                  <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)} className="p-1 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label="Descendre" disabled={i === sections.length - 1} onClick={() => move(i, 1)} className="p-1 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" aria-label={s.enabled ? "Masquer" : "Afficher"} onClick={() => setSections(sections.map((x) => (x.key === s.key ? { ...x, enabled: !x.enabled } : x)))} className="p-1">{s.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="Cuisine interactive">
            <div className="space-y-3">
              {SLOTS.map((slot) => (
                <SelectInput key={slot} label={SLOT_LABEL[slot]} value={slotMap[slot] ?? ""} onChange={(e) => setSlot(slot, e.target.value)}>
                  <option value="">— aucun —</option>
                  {products.map((p) => <option key={p.slug} value={p.slug}>{p.name.fr}</option>)}
                </SelectInput>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-500">Seuls les modèles 3D vérifiés s&apos;affichent dans la scène ; le point cliquable mène toujours à la fiche.</p>
          </Card>
        </div>
        <Card title="Aperçu" actions={<Btn tone="ghost" onClick={() => frame.current?.contentWindow?.location.reload()}><RefreshCw className="h-4 w-4" /></Btn>}>
          <div className="relative h-[75vh] overflow-hidden border border-line">
            <iframe ref={frame} src="/fr" title="Aperçu de la page d'accueil" className="absolute left-0 top-0 h-[166%] w-[166%] origin-top-left scale-[0.6]" />
          </div>
        </Card>
      </div>
    </>
  );
}
