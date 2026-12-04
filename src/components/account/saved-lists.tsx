"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { AddToCartButton } from "@/components/product/actions";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { formatMAD } from "@/lib/money";
import { useCompare, useHydrated, useWishlist } from "@/lib/stores";
import type { Brand, Product } from "@/lib/types";

function useProducts(slugs: string[], ready: boolean) {
  const [data, setData] = useState<Product[] | null>(null);
  const key = slugs.join(",");
  useEffect(() => {
    if (!ready || !key) return;
    let live = true;
    fetch(`/api/products?slugs=${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((d: Product[]) => live && setData(slugs.map((s) => d.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p))))
      .catch(() => live && setData([]));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return ready && !key ? [] : data;
}

export function WishlistView({ brands, whatsapp }: { brands: Pick<Brand, "slug" | "name">[]; whatsapp: string }) {
  const { dict, href } = useI18n();
  const hydrated = useHydrated();
  const ids = useWishlist((s) => s.ids);
  const products = useProducts(ids, hydrated);
  if (!hydrated || products === null) return <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-[4/5]" />)}</div>;
  if (!products.length)
    return (
      <div className="flex flex-col items-center border border-dashed border-line-strong py-20 text-center">
        <Heart className="h-8 w-8 text-champagne-800" strokeWidth={1.3} />
        <p className="mt-5 text-lg font-medium text-forest">{dict.wishlist.empty}</p>
        <p className="mt-2 text-sm text-ink-600">{dict.wishlist.hint}</p>
        <Link href={href("/boutique")} className={buttonClass("outline", "md", "mt-8")}>{dict.cart.emptyCta}</Link>
      </div>
    );
  return <ProductGrid products={products} brands={brands} whatsapp={whatsapp} listName="wishlist" />;
}

export function CompareView({ brands }: { brands: Pick<Brand, "slug" | "name">[] }) {
  const { dict, locale, href, t } = useI18n();
  const hydrated = useHydrated();
  const ids = useCompare((s) => s.ids);
  const toggle = useCompare((s) => s.toggle);
  const products = useProducts(ids, hydrated);
  if (!hydrated || products === null) return <div className="skeleton h-96" />;
  if (!products.length)
    return (
      <div className="border border-dashed border-line-strong py-20 text-center">
        <p className="text-lg font-medium text-forest">{dict.compare.empty}</p>
        <Link href={href("/boutique")} className={buttonClass("outline", "md", "mt-8")}>{dict.cart.emptyCta}</Link>
      </div>
    );
  const labels = new Map<string, { group: string; label: string }>();
  for (const p of products) for (const s of p.specs) labels.set(s.label.fr, { group: t(s.group), label: t(s.label) });
  const brandName = new Map(brands.map((b) => [b.slug, b.name]));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-48 align-bottom" />
            {products.map((p) => (
              <th key={p.slug} scope="col" className="w-64 px-3 pb-6 text-start align-top font-normal">
                <div className="relative aspect-[4/5] bg-[#eee8dc]">
                  {p.images[0] && <Image src={p.images[0].src} alt={t(p.images[0].alt)} fill sizes="256px" className="object-cover" />}
                  <button type="button" onClick={() => toggle(p.slug)} className="absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ivory/90 text-forest" aria-label={dict.product.compareRemove}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="eyebrow mt-4 !text-[0.65rem]">{brandName.get(p.brand)}</p>
                <Link href={href(`/produit/${p.slug}`)} className="mt-1 block font-medium text-forest hover:underline">{t(p.name)}</Link>
                <p className="mt-2 text-base font-semibold text-forest">{formatMAD(p.price, locale)}</p>
                <AddToCartButton product={p} className="mt-4 h-11 w-full px-4 text-[0.8rem]" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...labels.entries()].map(([key, l]) => (
            <tr key={key} className="border-t border-line">
              <th scope="row" className="py-3 pe-4 text-start font-normal text-ink-600">{l.label}</th>
              {products.map((p) => (
                <td key={p.slug} className="px-3 py-3 font-medium text-forest">{(p.specs.find((s) => s.label.fr === key) && t(p.specs.find((s) => s.label.fr === key)!.value)) || "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
