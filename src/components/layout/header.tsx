"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { useI18n } from "@/components/providers/i18n";
import { Drawer } from "@/components/ui/overlay";
import { useCart, useHydrated, useWishlist } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { Brand, Category } from "@/lib/types";
import { SearchOverlay } from "./search-overlay";

type NavCategory = Pick<Category, "slug" | "name" | "tagline" | "image" | "synonyms">;

function LanguageSwitch({ className }: { className?: string }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const sp = useSearchParams();
  const qs = sp.toString();
  const target = locale === "ar" ? `/fr${pathname === "/" ? "" : pathname}` : pathname.replace(/^\/fr(?=\/|$)/, "") || "/";
  return (
    <a
      href={`${target}${qs ? `?${qs}` : ""}`}
      hrefLang={locale === "ar" ? "fr-MA" : "ar-MA"}
      lang={locale === "ar" ? "fr" : "ar"}
      aria-label={dict.nav.switchLabel}
      className={cn("text-[0.8rem] font-semibold transition-opacity hover:opacity-70", className)}
    >
      {dict.nav.switchTo}
    </a>
  );
}

export function Header({ categories, brands, hasOffers, hasDemo }: { categories: NavCategory[]; brands: Pick<Brand, "slug" | "name">[]; hasOffers: boolean; hasDemo: boolean }) {
  const { dict, href, t, locale } = useI18n();
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "/fr";
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const hydrated = useHydrated();
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const setCartOpen = useCart((s) => s.setOpen);
  const wishCount = useWishlist((s) => s.ids.length);
  const megaTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setMobile(false);
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const transparent = isHome && !scrolled && !mega;
  const openMega = () => {
    clearTimeout(megaTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    megaTimer.current = setTimeout(() => setMega(false), 160);
  };

  const iconBtn = "relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-current/[0.08]";
  const count = (n: number) =>
    hydrated && n > 0 ? (
      <span className="absolute end-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-champagne px-1 text-[0.62rem] font-bold text-forest-950 tabular-nums">{n}</span>
    ) : null;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-out-expo)]",
          transparent ? "bg-transparent text-ivory" : "bg-ivory/92 text-forest shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl",
        )}
        onMouseLeave={closeMega}
      >
        <div className="container-x flex h-[var(--header-h)] items-center gap-3">
          <button type="button" className={cn(iconBtn, "-ms-2.5 lg:hidden")} onClick={() => setMobile(true)} aria-label={dict.nav.menu} aria-expanded={mobile}>
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <Link href={href("/")} aria-label="CUZINA — accueil" className="shrink-0">
            <Logo tone={transparent ? "light" : "dark"} className="text-[15px] sm:text-base" />
          </Link>

          <nav aria-label={dict.nav.categories} className="ms-10 hidden items-center gap-8 lg:flex">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-[0.85rem] font-semibold"
              aria-expanded={mega}
              aria-controls="mega-menu"
              onMouseEnter={openMega}
              onClick={() => setMega((v) => !v)}
            >
              {dict.nav.shop}
              <ChevronDown className={cn("h-3.5 w-3.5 transition", mega && "rotate-180")} strokeWidth={2} />
            </button>
            <Link href={href("/cuisine")} className="link-underline text-[0.85rem] font-semibold">
              {dict.nav.kitchen}
            </Link>
            {hasOffers && <Link href={href("/offres")} className="link-underline text-[0.85rem] font-semibold">
              {dict.nav.offers}
            </Link>}
            <Link href={href("/marques")} className="link-underline text-[0.85rem] font-semibold">
              {dict.nav.brands}
            </Link>
            <Link href={href("/guides")} className="link-underline text-[0.85rem] font-semibold">
              {dict.nav.guides}
            </Link>
          </nav>

          <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={() => setSearch(true)} className="relative inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full transition hover:bg-current/[0.08] sm:w-auto sm:border sm:border-current/20 sm:px-4" aria-label={dict.nav.search}>
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
              <span className="hidden text-[0.8rem] font-medium opacity-80 sm:inline">{dict.nav.search}</span>
              <kbd className="hidden rounded border border-current/20 px-1.5 text-[0.62rem] opacity-60 xl:inline" dir="ltr">
                ⌘K
              </kbd>
            </button>
            <Suspense fallback={<span className="mx-3 hidden w-12 md:inline-block" />}>
              <LanguageSwitch className="mx-3 hidden md:inline" />
            </Suspense>
            <Link href={href("/compte")} prefetch={false} className={cn(iconBtn, "hidden sm:grid")} aria-label={dict.nav.account}>
              <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </Link>
            <Link href={href("/favoris")} className={iconBtn} aria-label={`${dict.nav.wishlist}${hydrated && wishCount ? ` (${wishCount})` : ""}`}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {count(wishCount)}
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className={cn(iconBtn, "-me-2")} aria-label={`${dict.nav.cart}${hydrated && cartCount ? ` (${cartCount})` : ""}`}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {count(cartCount)}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div
              id="mega-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={openMega}
              className="absolute inset-x-0 top-full border-t border-line bg-ivory text-forest shadow-[var(--shadow-soft)]"
            >
              <div className="container-x grid max-h-[calc(100dvh-var(--header-h))] grid-cols-[1fr_240px] gap-12 overflow-y-auto py-10">
                <ul className="grid grid-cols-3 content-start gap-x-6 gap-y-4 xl:grid-cols-4">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={href(`/categorie/${c.slug}`)} className="group/m flex items-center gap-3.5">
                        <span className="relative block h-[70px] w-14 shrink-0 overflow-hidden bg-forest">
                          <Image src={c.image} alt="" fill sizes="56px" className="object-cover transition duration-700 group-hover/m:scale-105" />
                        </span>
                        <span>
                          <span className="block text-[0.86rem] font-semibold leading-tight">{t(c.name)}</span>
                          <span className="mt-1 line-clamp-2 text-[0.74rem] leading-snug text-ink-500">{t(c.tagline)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="border-s border-line ps-10">
                  <p className="eyebrow">{dict.nav.brands}</p>
                  <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    {brands.map((b) => (
                      <li key={b.slug}>
                        <Link href={href(`/marques/${b.slug}`)} className="link-underline text-[0.88rem] font-medium">
                          {b.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={href("/boutique")} className="mt-10 inline-flex text-[0.85rem] font-semibold text-champagne-800 hover:underline">
                    {dict.nav.allProducts} →
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <Drawer open={mobile} onClose={() => setMobile(false)} title={<Logo />} side="start">
        <nav aria-label={dict.nav.menu} className="px-6 py-6">
          <ul className="divide-y divide-line border-y border-line">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(`/categorie/${c.slug}`)} className="flex items-center gap-4 py-3">
                  <span className="relative h-14 w-12 shrink-0 overflow-hidden bg-forest">
                    <Image src={c.image} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="text-[0.95rem] font-medium text-forest">{t(c.name)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-4 text-[0.95rem] font-semibold text-forest">
            <li><Link href={href("/boutique")}>{dict.nav.allProducts}</Link></li>
            <li><Link href={href("/cuisine")}>{dict.nav.kitchen}</Link></li>
            {hasOffers && <li><Link href={href("/offres")}>{dict.nav.offers}</Link></li>}
            <li><Link href={href("/marques")}>{dict.nav.brands}</Link></li>
            <li><Link href={href("/guides")}>{dict.nav.guides}</Link></li>
            <li><Link href={href("/comparer")}>{dict.nav.compare}</Link></li>
            <li><Link href={href("/compte")} prefetch={false}>{dict.nav.account}</Link></li>
          </ul>
          <div className="mt-8 border-t border-line pt-6 text-forest">
            <Suspense>
              <LanguageSwitch />
            </Suspense>
          </div>
          {hasDemo && <p className="mt-6 text-xs text-ink-500" lang={locale}>{dict.footer.demo}</p>}
        </nav>
      </Drawer>

      <SearchOverlay open={search} onClose={() => setSearch(false)} categories={categories} />
    </>
  );
}
