import { ArrowUpRight, Headset, ShieldCheck, Truck, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { isRealPhone } from "@/lib/contact";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { BlogPost, Brand, Category, Collection, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

type Base = { locale: Locale; dict: Dictionary };

export function SectionHead({ eyebrow, title, action, className, tone = "dark" }: { eyebrow: string; title: string; action?: { label: string; href: string }; className?: string; tone?: "dark" | "light" }) {
  return (
    <div className={cn("mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14", className)}>
      <div className="max-w-3xl">
        <p className={cn("eyebrow", tone === "light" && "!text-champagne")}>{eyebrow}</p>
        <h2 className={cn("mt-4 text-headline font-medium", tone === "light" ? "text-ivory" : "text-forest")}>{title}</h2>
      </div>
      {action && (
        <Link href={action.href} className={cn("group inline-flex items-center gap-2 text-[0.88rem] font-semibold", tone === "light" ? "text-ivory" : "text-forest")}>
          <span className="link-underline">{action.label}</span>
          <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
        </Link>
      )}
    </div>
  );
}

export function CategoryShowroom({ locale, dict, categories, counts }: Base & { categories: Category[]; counts: Record<string, number> }) {
  return (
    <section className="container-x py-24 sm:py-32" aria-labelledby="showroom-title">
      <div className="mb-14 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <div>
          <p className="eyebrow">{dict.home.showroom}</p>
          <h2 id="showroom-title" className="mt-4 text-headline font-medium text-forest">{dict.home.showroomTitle}</h2>
        </div>
        <p className="max-w-md text-[1.02rem] leading-relaxed text-ink-600 lg:justify-self-end">{locale === "ar" ? `${categories.length} ${categories.length > 10 ? "قسماً" : "أقسام"} و${Object.values(counts).reduce((a, b) => a + b, 0)} جهازاً بأثمنة ومواصفات واضحة.` : `${categories.length} rayons et ${Object.values(counts).reduce((a, b) => a + b, 0)} appareils, avec le prix et les caractéristiques de chacun.`}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
        {categories.map((c, i) => {
          const big = i < 2;
          // 17 departments: 2 wide + 3 medium + rows of 4 on desktop, no orphan tile on phones.
          const medium = !big && i < 5 && categories.length % 4 === 1;
          return (
            <li key={c.slug} className={cn(big ? "col-span-2 sm:col-span-1 lg:col-span-6" : medium ? cn("lg:col-span-4", i === 2 && "max-lg:col-span-2") : "lg:col-span-3")}>
              <Link href={localePath(locale, `/categorie/${c.slug}`)} className="group relative block overflow-hidden bg-forest">
                <div className={cn("relative", big ? "aspect-[4/5] sm:aspect-[5/6]" : i === 2 && medium ? "aspect-[4/5] max-lg:aspect-[8/5]" : "aspect-[4/5]")}>
                  <Image src={c.image} alt={c.name[locale]} fill sizes={big ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"} className="object-cover transition duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-transparent transition duration-700 group-hover:from-forest-950/90" />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-ivory sm:p-7">
                  <div className="transition duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1">
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-champagne rtl:tracking-normal" dir="ltr">
                      {String(i + 1).padStart(2, "0")} · {counts[c.slug] ?? 0} {dict.home.products}
                    </p>
                    <h3 className={cn("mt-2 font-medium tracking-tight", big ? "text-[1.6rem] sm:text-[2.2rem]" : "text-[1.05rem] sm:text-[1.3rem]")}>{c.name[locale]}</h3>
                    {big && <p className="mt-2 max-w-sm text-sm text-ivory/70">{c.tagline[locale]}</p>}
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ivory/30 transition duration-500 group-hover:border-champagne group-hover:bg-champagne group-hover:text-forest-950">
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ProductSection({ locale, dict, eyebrow, title, products, brands, whatsapp, listName, viewAll, tone = "ivory" }: Base & { eyebrow: string; title: string; products: Product[]; brands: Brand[]; whatsapp: string; listName: string; viewAll?: string; tone?: "ivory" | "sand" }) {
  if (!products.length) return null;
  return (
    <section className={cn("py-24 sm:py-28", tone === "sand" && "bg-ivory-200")}>
      <div className="container-x">
        <SectionHead eyebrow={eyebrow} title={title} action={viewAll ? { label: dict.home.viewAll, href: localePath(locale, viewAll) } : undefined} />
        <ProductGrid products={products} brands={brands} whatsapp={whatsapp} listName={listName} rail />
      </div>
    </section>
  );
}

export function StorySection({ locale, product, children }: { locale: Locale; product: Product | null; children: React.ReactNode }) {
  if (!product) return null;
  return (
    <section className="bg-forest text-ivory">
      <div className="container-x grid items-center gap-12 py-24 sm:py-32 lg:grid-cols-2 lg:gap-20">
        <div className="order-2 lg:order-1">
          <p className="eyebrow !text-champagne">{locale === "ar" ? "تجربة المنتج" : "L'expérience produit"}</p>
          <h2 className="mt-5 text-headline font-medium">{locale === "ar" ? "كل جهاز، من كل الزوايا." : "Chaque appareil, sous tous les angles."}</h2>
          <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-ivory/75">
            {locale === "ar"
              ? "صور استوديو، عرض 360°، نماذج ثلاثية الأبعاد بأبواب تُفتح، وأبعاد دقيقة: لتعرف ما تشتريه قبل أن يصل إلى بيتك."
              : "Photos studio, rotation 360°, modèles 3D aux portes qui s'ouvrent et dimensions exactes : vous savez ce que vous achetez avant qu'il n'arrive chez vous."}
          </p>
          <ul className="mt-10 grid max-w-md grid-cols-2 gap-px bg-ivory/15">
            {(locale === "ar" ? ["استوديو", "360°", "ثلاثي الأبعاد", "الأبعاد"] : ["Studio", "360°", "3D", "Dimensions"]).map((x, i) => (
              <li key={x} className="bg-forest p-5">
                <span className="font-mono text-xs text-champagne" dir="ltr">0{i + 1}</span>
                <p className="mt-2 text-lg font-medium">{x}</p>
              </li>
            ))}
          </ul>
          <Link href={localePath(locale, `/produit/${product.slug}`)} className="mt-10 inline-flex items-center gap-2 text-[0.9rem] font-semibold text-champagne hover:underline">
            {product.name[locale]} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="order-1 lg:order-2">{children}</div>
      </div>
    </section>
  );
}

export function KitchenSection({ dict, children }: Base & { children: React.ReactNode }) {
  return (
    <section className="py-24 sm:py-32" aria-labelledby="kitchen-title">
      <div className="container-x">
        <div className="mb-12 grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow">{dict.home.kitchen}</p>
            <h2 id="kitchen-title" className="mt-4 text-headline font-medium text-forest">{dict.home.kitchenTitle}</h2>
          </div>
          <p className="max-w-md text-[1.02rem] text-ink-600 lg:justify-self-end">{dict.home.kitchenText}</p>
        </div>
      </div>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function CollectionsSection({ locale, dict, collections }: Base & { collections: Collection[] }) {
  if (!collections.length) return null;
  return (
    <section className="bg-ivory-200 py-24 sm:py-28">
      <div className="container-x">
        <SectionHead eyebrow={dict.home.collections} title={dict.home.collectionsTitle} />
        <ul className="grid gap-4 md:grid-cols-3">
          {collections.map((c, i) => (
            <li key={c.slug} className={cn(i === 0 && "md:row-span-2")}>
              <Link href={`${localePath(locale, "/boutique")}?collection=${c.slug}`} className="group relative block h-full overflow-hidden bg-forest">
                <div className={cn("relative", i === 0 ? "aspect-[4/5] md:h-full md:aspect-auto md:min-h-[560px]" : "aspect-[16/10]")}>
                  <Image src={c.image} alt={c.title[locale]} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-[1400ms] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 to-transparent" />
                </div>
                <div className="absolute bottom-0 p-6 text-ivory sm:p-8">
                  <h3 className="text-[1.6rem] font-medium tracking-tight">{c.title[locale]}</h3>
                  <p className="mt-2 max-w-xs text-sm text-ivory/75">{c.text[locale]}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function BrandsSection({ locale, dict, brands, counts }: Base & { brands: Brand[]; counts: Record<string, number> }) {
  return (
    <section className="py-24 sm:py-28">
      <div className="container-x">
        <SectionHead eyebrow={dict.home.brands} title={dict.home.brandsTitle} action={{ label: dict.home.viewAll, href: localePath(locale, "/marques") }} />
        <ul className="grid grid-cols-2 border-s border-t border-line sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <li key={b.slug} className="border-b border-e border-line">
              <Link href={localePath(locale, `/marques/${b.slug}`)} className="group flex aspect-[4/3] flex-col items-center justify-center gap-2 p-6 transition hover:bg-forest hover:text-ivory">
                <span className="text-[1.25rem] font-semibold tracking-[0.08em] text-forest transition group-hover:text-ivory" dir="ltr">{b.name}</span>
                <span className="text-[0.72rem] text-ink-500 group-hover:text-ivory/70">{counts[b.slug] ?? 0} {dict.home.products}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function OffersSection({ locale, dict, products, brands, whatsapp }: Base & { products: Product[]; brands: Brand[]; whatsapp: string }) {
  if (!products.length) return null;
  return (
    <section className="bg-forest-950 py-24 text-ivory sm:py-28">
      <div className="container-x">
        <SectionHead tone="light" eyebrow={dict.home.offers} title={dict.home.offersTitle} action={{ label: dict.home.viewAll, href: localePath(locale, "/offres") }} />
        <p className="-mt-8 mb-12 max-w-lg text-sm text-ivory/60">{dict.home.offersText}</p>
        <div className="[&_.eyebrow]:!text-champagne [&_.text-champagne-800]:!text-champagne [&_.text-forest]:text-ivory [&_.text-ink]:text-ivory [&_.text-ink-500]:text-ivory/75 [&_.text-ink-600]:text-ivory/80 [&_.text-success]:!text-[#8fd1ad]">
          <ProductGrid products={products} brands={brands} whatsapp={whatsapp} listName="offers" rail />
        </div>
      </div>
    </section>
  );
}

export function GuidesSection({ locale, dict, posts }: Base & { posts: BlogPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="py-24 sm:py-28">
      <div className="container-x">
        <SectionHead eyebrow={dict.home.guides} title={dict.home.guidesTitle} action={{ label: dict.home.viewAll, href: localePath(locale, "/guides") }} />
        <ul className="grid gap-10 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <li key={p.slug}>
              <Link href={localePath(locale, `/guides/${p.slug}`)} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-forest">
                  <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-[1400ms] group-hover:scale-105" />
                </div>
                <p className="mt-5 text-xs text-ink-500">{p.readingMinutes} {dict.home.minutes}</p>
                <h3 className="mt-2 text-[1.3rem] font-medium leading-snug tracking-tight text-forest group-hover:underline">{p.title[locale]}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-600">{p.excerpt[locale]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const SERVICE_ICONS = [Truck, Wallet, ShieldCheck, Headset];

export function ServicesSection({ locale, dict, whatsapp }: Base & { whatsapp: string }) {
  const services = dict.services.map((s, i) => (i === 3 && !isRealPhone(whatsapp) ? dict.serviceMail : s));
  return (
    <section className="border-y border-line bg-ivory-200" aria-label={dict.home.services}>
      <ul className="container-x grid gap-px sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => {
          const Icon = SERVICE_ICONS[i];
          return (
            <li key={s.t} className="flex gap-4 py-10 lg:px-6 lg:first:ps-0">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-champagne-800" strokeWidth={1.4} />
              <div>
                <p className="font-semibold text-forest">{s.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{s.d}</p>
                {i === 2 && (
                  <Link href={localePath(locale, "/livraison-garantie")} className="mt-2 inline-block text-xs font-semibold text-champagne-800 hover:underline">
                    {dict.footer.delivery} →
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function NewsletterSection({ dict }: Base) {
  return (
    <section className="py-24 sm:py-32">
      <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="eyebrow">{dict.home.newsletter}</p>
          <h2 className="mt-4 text-headline font-medium text-forest">{dict.home.newsletterTitle}</h2>
        </div>
        <div className="max-w-lg lg:justify-self-end lg:w-full">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
