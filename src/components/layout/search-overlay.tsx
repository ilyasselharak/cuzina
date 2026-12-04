"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpLeft, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import { track } from "@/lib/analytics";
import { formatMAD } from "@/lib/money";
import { normalize, searchDocs, tokens, type SearchDoc } from "@/lib/search";
import type { Category } from "@/lib/types";
import { useHydrated } from "@/lib/stores";

let indexPromise: Promise<SearchDoc[]> | null = null;
export function loadSearchIndex() {
  if (!indexPromise)
    indexPromise = fetch("/api/search-index")
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => {
        indexPromise = null;
        return [];
      });
  return indexPromise;
}

const POPULAR = { fr: ["Frigo", "Machine à laver", "Climatiseur", "Air fryer", "Chauffe-eau"], ar: ["ثلاجة", "غسالة", "مكيف", "قلاية هوائية", "سخان"] };

export function SearchOverlay({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: Pick<Category, "slug" | "name" | "synonyms" | "image">[] }) {
  const { dict, locale, href, t } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const trackTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!open) return;
    loadSearchIndex().then(setDocs);
    const tm = setTimeout(() => input.current?.focus(), 50);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(tm);
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => (docs && q.trim().length >= 2 ? searchDocs(docs, q, 8) : []), [docs, q]);
  const catHits = useMemo(() => {
    const qt = tokens(q);
    if (!qt.length || q.trim().length < 2) return [];
    return categories
      .filter((c) => {
        const words = normalize([c.name.fr, c.name.ar, ...c.synonyms].join(" ")).split(" ");
        return qt.every((tk) => words.some((w) => w.startsWith(tk) || (tk.length >= 4 && w.includes(tk))));
      })
      .slice(0, 3);
  }, [categories, q]);

  useEffect(() => {
    clearTimeout(trackTimer.current);
    if (q.trim().length >= 3) trackTimer.current = setTimeout(() => track("search", { search_term: q.trim() }), 1200);
  }, [q]);

  const submit = (term = q) => {
    const s = term.trim();
    if (!s) return;
    track("search", { search_term: s }, `submit:${s.toLowerCase()}`);
    onClose();
    router.push(`${href("/recherche")}?q=${encodeURIComponent(s)}`);
  };

  const mounted = useHydrated();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] overflow-y-auto bg-ivory" dir={locale === "ar" ? "rtl" : "ltr"} role="dialog" aria-modal="true" aria-label={dict.search.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="container-x py-5 sm:py-8">
            <div className="flex items-center gap-3 border-b-2 border-forest pb-3">
              <Search className="h-6 w-6 shrink-0 text-forest" strokeWidth={1.5} />
              <input
                ref={input}
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(-1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(results.length - 1, a + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(-1, a - 1));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (active >= 0 && results[active]) {
                      onClose();
                      router.push(href(`/produit/${results[active].slug}`));
                    } else submit();
                  }
                }}
                placeholder={dict.search.placeholder}
                aria-label={dict.search.title}
                aria-controls="search-results"
                aria-activedescendant={active >= 0 ? `sr-${active}` : undefined}
                autoComplete="off"
                enterKeyHint="search"
                className="min-w-0 flex-1 bg-transparent text-[1.6rem] font-medium tracking-tight text-forest placeholder:text-ink-500/50 focus:outline-none sm:text-[2.4rem]"
              />
              <button type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-forest hover:bg-forest/5" aria-label={dict.nav.close}>
                <X className="h-6 w-6" strokeWidth={1.5} />
              </button>
            </div>

            {q.trim().length < 2 ? (
              <div className="py-10">
                <p className="eyebrow">{dict.search.suggestions}</p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {POPULAR[locale].map((s) => (
                    <button key={s} type="button" onClick={() => { setQ(s); setActive(-1); }} className="rounded-full border border-line-strong px-4 py-2 text-[0.9rem] text-forest transition hover:border-forest hover:bg-forest hover:text-ivory">
                      {s}
                    </button>
                  ))}
                </div>
                <p className="eyebrow mt-12">{dict.search.categories}</p>
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={href(`/categorie/${c.slug}`)} onClick={onClose} className="group flex items-center gap-3">
                        <span className="relative h-12 w-10 shrink-0 overflow-hidden bg-forest">
                          <Image src={c.image} alt="" fill sizes="40px" className="object-cover" />
                        </span>
                        <span className="text-[0.88rem] font-medium text-forest group-hover:underline">{t(c.name)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="grid gap-10 py-8 lg:grid-cols-[260px_1fr]">
                <div>
                  <p className="eyebrow">{dict.search.categories}</p>
                  <ul className="mt-4 space-y-2">
                    {catHits.length === 0 && <li className="text-sm text-ink-500">—</li>}
                    {catHits.map((c) => (
                      <li key={c.slug}>
                        <Link href={href(`/categorie/${c.slug}`)} onClick={onClose} className="inline-flex items-center gap-2 text-[1.05rem] font-medium text-forest hover:underline">
                          <ArrowUpLeft className="h-4 w-4 rotate-90 rtl:rotate-0" strokeWidth={1.6} />
                          {t(c.name)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="eyebrow">{dict.search.products}</p>
                  {docs === null ? (
                    <div className="mt-4 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16" />)}</div>
                  ) : results.length === 0 ? (
                    <div className="mt-4 max-w-lg">
                      <p className="text-[1.05rem] font-medium text-forest">{dict.search.empty.replace("{q}", q)}</p>
                      <p className="mt-2 text-sm text-ink-600">{dict.search.emptyHint}</p>
                    </div>
                  ) : (
                    <ul id="search-results" role="listbox" className="mt-3 divide-y divide-line">
                      {results.map((r, i) => (
                        <li key={r.id} id={`sr-${i}`} role="option" aria-selected={i === active}>
                          <Link href={href(`/produit/${r.slug}`)} onClick={onClose} className={`flex items-center gap-4 py-3 transition ${i === active ? "bg-forest/[0.04]" : ""}`}>
                            <span className="relative h-16 w-[52px] shrink-0 overflow-hidden bg-[#eee8dc]">{r.image && <Image src={r.image} alt="" fill sizes="52px" className="object-cover" />}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[0.98rem] font-medium text-forest">{t(r.name)}</span>
                              <span className="block text-xs uppercase tracking-wider text-ink-500" dir="ltr">{r.sku}</span>
                            </span>
                            <span className="shrink-0 text-[0.95rem] font-semibold tabular-nums text-forest">{formatMAD(r.price, locale)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {results.length > 0 && (
                    <button type="button" onClick={() => submit()} className="mt-6 text-[0.88rem] font-semibold text-champagne-800 hover:underline">
                      {dict.search.seeAll} →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
