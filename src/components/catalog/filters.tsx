"use client";

import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/providers/i18n";
import { Drawer } from "@/components/ui/overlay";
import { cn } from "@/lib/utils";
import type { AttributeKey } from "@/lib/types";

export type FacetData = {
  brands: { slug: string; name: string; count: number }[];
  attrs: Partial<Record<AttributeKey, { value: string; count: number }[]>>;
  priceMin: number;
  priceMax: number;
};

function useParamsUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in changes)) next.delete("page");
    const qs = next.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { sp, update, pending };
}

function FilterBody({ facets }: { facets: FacetData }) {
  const { dict } = useI18n();
  const { sp, update } = useParamsUpdater();
  const listOf = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
  const toggle = (k: string, v: string) => {
    const cur = listOf(k);
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    update({ [k]: next.join(",") || null });
  };
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");
  const box = (checked: boolean) => cn("grid h-[18px] w-[18px] shrink-0 place-items-center border transition", checked ? "border-forest bg-forest" : "border-line-strong");

  const Option = ({ k, value, label, count }: { k: string; value: string; label: string; count: number }) => {
    const checked = listOf(k).includes(value);
    return (
      <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.88rem] text-ink-600 hover:text-forest">
        <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(k, value)} />
        <span className={box(checked)} aria-hidden>{checked && <span className="h-2 w-2 bg-ivory" />}</span>
        <span className="flex-1">{label}</span>
        <span className="text-xs tabular-nums text-ink-500">{count}</span>
      </label>
    );
  };

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-forest rtl:tracking-normal">{dict.catalog.availability}</legend>
        {[
          ["stock", dict.catalog.inStockOnly],
          ["sale", dict.catalog.onSale],
        ].map(([k, label]) => {
          const checked = sp.get(k) === "1";
          return (
            <label key={k} className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.88rem] text-ink-600 hover:text-forest">
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => update({ [k]: checked ? null : "1" })} />
              <span className={box(checked)} aria-hidden>{checked && <span className="h-2 w-2 bg-ivory" />}</span>
              {label}
            </label>
          );
        })}
      </fieldset>

      {facets.brands.length > 1 && (
        <fieldset>
          <legend className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-forest rtl:tracking-normal">{dict.catalog.brand}</legend>
          {facets.brands.map((b) => (
            <Option key={b.slug} k="brand" value={b.slug} label={b.name} count={b.count} />
          ))}
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-forest rtl:tracking-normal">{dict.catalog.price}</legend>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ min: min.replace(/\D/g, "") || null, max: max.replace(/\D/g, "") || null });
          }}
        >
          <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder={`${dict.catalog.min} ${facets.priceMin}`} aria-label={dict.catalog.min} className="h-10 w-full min-w-0 border border-line-strong bg-white/60 px-3 text-sm focus:border-forest focus:outline-none" />
          <span className="text-ink-500">–</span>
          <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder={`${dict.catalog.max} ${facets.priceMax}`} aria-label={dict.catalog.max} className="h-10 w-full min-w-0 border border-line-strong bg-white/60 px-3 text-sm focus:border-forest focus:outline-none" />
          <button type="submit" className="h-10 shrink-0 bg-forest px-3 text-sm font-semibold text-ivory">OK</button>
        </form>
      </fieldset>

      {(Object.entries(facets.attrs) as [AttributeKey, { value: string; count: number }[]][]).map(([k, opts]) => (
        <fieldset key={k}>
          <legend className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-forest rtl:tracking-normal">{dict.catalog.attributes[k]}</legend>
          {opts.map((o) => (
            <Option key={o.value} k={`a_${k}`} value={o.value} label={o.value} count={o.count} />
          ))}
        </fieldset>
      ))}
    </div>
  );
}

export function FiltersSidebar({ facets }: { facets: FacetData }) {
  return (
    <aside className="hidden lg:block" aria-label="Filtres">
      <FilterBody facets={facets} />
    </aside>
  );
}

export function Toolbar({ facets, count, view, active }: { facets: FacetData; count: number; view: "grid" | "list"; active: boolean }) {
  const { dict } = useI18n();
  const { sp, update, pending } = useParamsUpdater();
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3 border-b border-line pb-4">
      <p className={cn("me-auto text-sm text-ink-600 transition-opacity", pending && "opacity-50")} aria-live="polite">
        {count === 1 ? dict.catalog.result1 : dict.catalog.results.replace("{n}", String(count))}
      </p>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 border border-line-strong px-4 text-sm font-semibold text-forest lg:hidden">
        <SlidersHorizontal className="h-4 w-4" /> {dict.catalog.filters}
        {active && <span className="h-1.5 w-1.5 rounded-full bg-champagne" />}
      </button>
      {active && (
        <button type="button" onClick={() => update({ brand: null, min: null, max: null, stock: null, sale: null, ...Object.fromEntries([...sp.keys()].filter((k) => k.startsWith("a_")).map((k) => [k, null])) })} className="text-sm font-semibold text-champagne-800 hover:underline">
          {dict.catalog.clear}
        </button>
      )}
      <label className="flex items-center gap-2 text-sm text-ink-600">
        <span className="hidden sm:inline">{dict.catalog.sort}</span>
        <select aria-label={dict.catalog.sort} value={sp.get("sort") ?? "relevance"} onChange={(e) => update({ sort: e.target.value === "relevance" ? null : e.target.value })} className="h-10 border border-line-strong bg-transparent px-3 text-sm font-medium text-forest focus:border-forest focus:outline-none">
          {Object.entries(dict.catalog.sorts).map(([k, l]) => (
            <option key={k} value={k}>{l}</option>
          ))}
        </select>
      </label>
      <div className="hidden items-center border border-line-strong sm:flex" role="group" aria-label={dict.catalog.grid}>
        {(["grid", "list"] as const).map((v) => (
          <button key={v} type="button" onClick={() => update({ view: v === "grid" ? null : v, page: sp.get("page") })} aria-pressed={view === v} aria-label={v === "grid" ? dict.catalog.grid : dict.catalog.list} className={cn("grid h-10 w-10 place-items-center", view === v ? "bg-forest text-ivory" : "text-forest")}>
            {v === "grid" ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
          </button>
        ))}
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title={dict.catalog.filters} side="start" footer={<button type="button" onClick={() => setOpen(false)} className="h-12 w-full bg-forest font-semibold text-ivory">{dict.catalog.apply} ({count})</button>}>
        <div className="p-6">
          <FilterBody facets={facets} />
        </div>
      </Drawer>
    </div>
  );
}
