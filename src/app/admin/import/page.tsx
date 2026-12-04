"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Card, PageHeader, TextArea, useSave } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

/** Minimal RFC-4180 CSV parser (quotes, escaped quotes, commas/semicolons, newlines in quotes). */
function parseCsv(text: string) {
  const sep = (text.split("\n")[0].match(/;/g)?.length ?? 0) > (text.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((x) => x !== "")) rows.push(row);
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

/** CSV columns → product payload. Nested data (specs, images) are JSON columns. */
function csvRowToProduct(r: Record<string, string>) {
  const num = (v?: string) => (v ? Number(v.replace(/\s/g, "").replace(",", ".")) : undefined);
  const json = (v?: string) => { try { return v ? JSON.parse(v) : undefined; } catch { return undefined; } };
  return {
    slug: r.slug, sku: r.sku, modelRef: r.modelRef ?? r.model ?? "", brand: r.brand, category: r.category,
    name: { fr: r.name_fr ?? "", ar: r.name_ar ?? "" }, short: { fr: r.short_fr ?? "", ar: r.short_ar ?? "" }, description: { fr: r.description_fr ?? "", ar: r.description_ar ?? "" },
    price: num(r.price) ?? 0, compareAtPrice: num(r.compareAtPrice) ?? null, stock: num(r.stock) ?? 0, warrantyMonths: num(r.warrantyMonths) ?? 24,
    status: (r.status as "draft") || "draft",
    dimensions: r.widthMm ? { widthMm: num(r.widthMm)!, heightMm: num(r.heightMm)!, depthMm: num(r.depthMm)!, weightKg: num(r.weightKg) } : undefined,
    images: json(r.images) ?? (r.image ? [{ src: r.image, kind: "studio", width: 1200, height: 1500, alt: { fr: r.name_fr ?? "", ar: r.name_ar ?? "" } }] : []),
    specs: json(r.specs) ?? [], attributes: json(r.attributes) ?? {}, faq: json(r.faq) ?? [],
  };
}

const SAMPLE = `slug,sku,modelRef,brand,category,name_fr,name_ar,short_fr,short_ar,price,stock,widthMm,heightMm,depthMm,image
exemple-frigo-xyz,EX-XYZ,XYZ,nordvik,refrigerateurs,Réfrigérateur XYZ,ثلاجة XYZ,350 L No Frost,350 لتر,7990,5,600,1850,650,/images/products/nordvik-refrigerateur-combine-nc360-noir/studio-front.webp`;

export default function Import() {
  const importProducts = useMutation(api.admin.importer.importProducts);
  const { run, busy } = useSave();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [report, setReport] = useState<{ row: number; sku?: string; action: string; message?: string }[] | null>(null);
  const parse = (raw: string) => {
    setReport(null);
    const t = raw.trim();
    if (!t) return setRows([]);
    try {
      const data = t.startsWith("[") || t.startsWith("{") ? JSON.parse(t) : parseCsv(t).map(csvRowToProduct);
      setRows(Array.isArray(data) ? data : data.products ?? []);
    } catch {
      setRows([]);
    }
  };
  return (
    <>
      <PageHeader title="Import catalogue" subtitle="CSV ou JSON (export autorisé d'un catalogue). Validation complète côté serveur, mise à jour par SKU, produits créés en brouillon." />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card title="Données">
          <input type="file" accept=".csv,.json,text/csv,application/json" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const t = await f.text(); setText(t); parse(t); } }} className="mb-3 text-sm" />
          <TextArea rows={14} value={text} onChange={(e) => { setText(e.target.value); parse(e.target.value); }} placeholder={SAMPLE} className="font-mono" />
          <p className="mt-2 text-xs text-ink-500">{rows.length} ligne(s) détectée(s). Colonnes JSON acceptées : images, specs, attributes, faq. Les modèles 3D importés restent non vérifiés.</p>
          <div className="mt-4 flex gap-2">
            <Btn tone="outline" disabled={busy || !rows.length} onClick={async () => setReport((await run(() => importProducts({ rows: rows.slice(0, 200), dryRun: true }), "Validation terminée", { refresh: false })) ?? null)}>Valider (simulation)</Btn>
            <Btn disabled={busy || !rows.length || !report || report.some((r) => r.action === "error")} onClick={async () => setReport((await run(() => importProducts({ rows: rows.slice(0, 200), dryRun: false }), "Import terminé")) ?? null)}>Importer</Btn>
          </div>
        </Card>
        <Card title="Rapport">
          {!report ? <p className="text-sm text-ink-500">Lancez d&apos;abord une simulation : l&apos;import n&apos;est possible que sans erreur.</p> : (
            <ul className="max-h-[480px] divide-y divide-line overflow-y-auto text-sm">
              {report.map((r) => <li key={r.row} className="py-2"><span className={cn("font-semibold", r.action === "error" ? "text-danger" : "text-success")}>L{r.row} · {r.action}</span> <span className="font-mono text-xs">{r.sku}</span>{r.message && <span className="block text-xs text-ink-600">{r.message}</span>}</li>)}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
