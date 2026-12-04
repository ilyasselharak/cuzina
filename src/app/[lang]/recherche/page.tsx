import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogResults, CatalogSkeleton } from "@/components/catalog/catalog-view";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { normalize, searchDocs, tokens } from "@/lib/search";
import { getBootstrap, getProducts, getSearchIndex } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateMetadata({ params }: PageProps<"/[lang]/recherche">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return { title: getDictionary(locale).search.title, robots: { index: false, follow: true } };
}

export default function SearchPage(props: PageProps<"/[lang]/recherche">) {
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <Suspense fallback={<CatalogSkeleton />}>
        <Results {...props} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: PageProps<"/[lang]/recherche">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.slice(0, 80) ?? "";
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, products, index] = await Promise.all([getBootstrap(), getProducts(), getSearchIndex()]);
  const hits = q ? searchDocs(index, q, 200) : [];
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const results = hits.map((h) => bySlug.get(h.slug)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const qt = tokens(q);
  const cats = boot.categories.filter((c) => qt.length && qt.every((t) => normalize([c.name.fr, c.name.ar, ...c.synonyms].join(" ")).split(" ").some((w) => w.startsWith(t))));
  return (
    <>
      <header className="mb-10 border-b border-line pb-8">
        <p className="eyebrow">{dict.search.title}</p>
        <h1 className="mt-4 text-headline font-medium text-forest">{q ? dict.search.resultsFor.replace("{q}", q) : dict.search.title}</h1>
        {cats.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {cats.map((c) => (
              <Link key={c.slug} href={localePath(locale, `/categorie/${c.slug}`)} className="rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-forest hover:border-forest hover:bg-forest hover:text-ivory">{c.name[locale]} →</Link>
            ))}
          </div>
        )}
      </header>
      <CatalogResults
        products={results}
        searchParams={Promise.resolve(sp)}
        locale={locale}
        dict={dict}
        brands={boot.brands}
        whatsapp={boot.settings.whatsapp}
        attributeKeys={[]}
        basePath="/recherche"
        listName="search"
        keepOrder
        emptyNode={
          <div className="border border-dashed border-line-strong px-6 py-16 text-center">
            <p className="text-lg font-medium text-forest">{dict.search.empty.replace("{q}", q)}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{dict.search.emptyHint}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {boot.categories.slice(0, 6).map((c) => (
                <Link key={c.slug} href={localePath(locale, `/categorie/${c.slug}`)} className="rounded-full border border-line-strong px-4 py-2 text-sm text-forest hover:bg-forest hover:text-ivory">{c.name[locale]}</Link>
              ))}
            </div>
          </div>
        }
      />
    </>
  );
}
