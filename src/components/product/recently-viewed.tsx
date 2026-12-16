"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadSearchIndex } from "@/components/layout/search-overlay";
import { useI18n } from "@/components/providers/i18n";
import { mediaFit, mediaFrame } from "@/lib/media";
import { formatMAD } from "@/lib/money";
import type { SearchDoc } from "@/lib/search";
import { useHydrated, useRecent } from "@/lib/stores";

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { dict, locale, href, t } = useI18n();
  const hydrated = useHydrated();
  const slugs = useRecent((s) => s.slugs).filter((s) => s !== exclude).slice(0, 6);
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  useEffect(() => {
    if (hydrated && slugs.length) loadSearchIndex().then(setDocs);
  }, [hydrated, slugs.length]);
  if (!hydrated || !slugs.length || !docs) return null;
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  const items = slugs.map((s) => bySlug.get(s)).filter((d): d is SearchDoc => Boolean(d));
  if (!items.length) return null;
  return (
    <section className="container-x py-20" aria-labelledby="recent-title">
      <h2 id="recent-title" className="text-title font-medium text-forest">{dict.product.recent}</h2>
      <ul className="no-scrollbar mt-8 flex gap-4 overflow-x-auto pb-2">
        {items.map((d) => (
          <li key={d.id} className="w-40 shrink-0 sm:w-48">
            <Link href={href(`/produit/${d.slug}`)} className="group block">
              <span className={`relative block aspect-[4/5] overflow-hidden ${mediaFrame(d.image)}`}>{d.image && <Image src={d.image} alt="" fill sizes="192px" className={`${mediaFit(d.image)} transition duration-700 group-hover:scale-105`} />}</span>
              <span className="mt-3 block text-[0.85rem] font-medium leading-snug text-forest group-hover:underline">{t(d.name)}</span>
              <span className="mt-1 block text-[0.85rem] font-semibold tabular-nums text-forest">{formatMAD(d.price, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
