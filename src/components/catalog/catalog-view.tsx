import Link from "next/link";
import { SearchX } from "lucide-react";
import { ProductCardSkeleton } from "@/components/product/product-card";
import { applyFilters, facets as computeFacets, hasActiveFilters, PAGE_SIZE, parseFilters, type Params } from "@/lib/catalog-filter";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { AttributeKey, Brand, Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FiltersSidebar, Toolbar } from "./filters";
import { ProductGrid } from "./product-grid";

export async function CatalogResults({
  products,
  searchParams,
  locale,
  dict,
  brands,
  whatsapp,
  attributeKeys,
  basePath,
  listName,
  keepOrder,
  emptyNode,
}: {
  products: Product[];
  searchParams: Promise<Params>;
  locale: Locale;
  dict: Dictionary;
  brands: Brand[];
  whatsapp: string;
  attributeKeys: AttributeKey[];
  basePath: string;
  listName: string;
  keepOrder?: boolean;
  emptyNode?: React.ReactNode;
}) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const filtered = applyFilters(products, f, locale, keepOrder);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  const slice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const fc = computeFacets(products, attributeKeys);
  const brandName = new Map(brands.map((b) => [b.slug, b.name]));
  const facetData = { ...fc, brands: fc.brands.map((b) => ({ ...b, name: brandName.get(b.slug) ?? b.slug })) };
  const pageHref = (n: number) => {
    const q = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (v === undefined ? [] : [[k, Array.isArray(v) ? v[0] : v]])));
    if (n === 1) q.delete("page");
    else q.set("page", String(n));
    const s = q.toString();
    return `${localePath(locale, basePath)}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-14">
      <FiltersSidebar facets={facetData} />
      <div>
        <h2 className="sr-only">{dict.search.products}</h2>
        <Toolbar facets={facetData} count={filtered.length} view={f.view} active={hasActiveFilters(f)} />
        {slice.length === 0 ? (
          emptyNode ?? (
            <div className="flex flex-col items-center border border-dashed border-line-strong px-6 py-20 text-center">
              <SearchX className="h-8 w-8 text-champagne-800" strokeWidth={1.3} />
              <p className="mt-5 text-lg font-medium text-forest">{dict.catalog.empty}</p>
              <p className="mt-2 max-w-sm text-sm text-ink-600">{dict.catalog.emptyHint}</p>
              <Link href={localePath(locale, basePath)} className="mt-6 text-sm font-semibold text-champagne-800 hover:underline">{dict.catalog.clear}</Link>
            </div>
          )
        ) : (
          <ProductGrid products={slice} brands={brands} whatsapp={whatsapp} listName={listName} layout={f.view} priorityCount={f.view === "grid" ? 4 : 2} />
        )}
        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-1.5">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={pageHref(n)} aria-current={n === page ? "page" : undefined} className={cn("grid h-10 w-10 place-items-center text-sm font-semibold tabular-nums", n === page ? "bg-forest text-ivory" : "text-forest hover:bg-forest/5")}>
                {n}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-14" aria-busy="true">
      <div className="hidden space-y-3 lg:block">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-5" />)}</div>
      <div>
        <div className="skeleton mb-8 h-10" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
      </div>
    </div>
  );
}

export function PageIntro({ eyebrow, title, text, children }: { eyebrow: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-12 grid gap-6 border-b border-line pb-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 text-headline font-medium text-forest">{title}</h1>
      </div>
      {text && <p className="max-w-xl text-[1rem] leading-relaxed text-ink-600 lg:justify-self-end">{text}</p>}
      {children}
    </header>
  );
}
