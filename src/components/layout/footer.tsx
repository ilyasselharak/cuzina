import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Category, SiteSettings } from "@/lib/types";
import { NewsletterForm } from "./newsletter-form";

export function Footer({ locale, dict, categories, settings }: { locale: Locale; dict: Dictionary; categories: Category[]; settings: SiteSettings }) {
  const href = (p: string) => localePath(locale, p);
  const year = 2026;
  return (
    <footer className="relative overflow-hidden bg-forest text-ivory">
      <div className="container-x grid gap-14 pb-12 pt-20 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo tone="light" className="text-lg" />
          <p className="mt-6 text-[0.95rem] leading-relaxed text-ivory/70">{dict.footer.tagline}</p>
          <p className="mt-8 eyebrow !text-champagne">{dict.home.newsletter}</p>
          <NewsletterForm compact />
        </div>
        <nav aria-label={dict.footer.shop}>
          <p className="eyebrow !text-champagne">{dict.footer.shop}</p>
          <ul className="mt-5 space-y-2.5 text-[0.9rem] text-ivory/80">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(`/categorie/${c.slug}`)} className="hover:text-ivory">
                  {c.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={dict.footer.help}>
          <p className="eyebrow !text-champagne">{dict.footer.help}</p>
          <ul className="mt-5 space-y-2.5 text-[0.9rem] text-ivory/80">
            <li><Link href={href("/livraison-garantie")} className="hover:text-ivory">{dict.footer.delivery}</Link></li>
            <li><Link href={href("/guides")} className="hover:text-ivory">{dict.nav.guides}</Link></li>
            <li><Link href={href("/marques")} className="hover:text-ivory">{dict.nav.brands}</Link></li>
            <li><Link href={href("/comparer")} className="hover:text-ivory">{dict.nav.compare}</Link></li>
            <li><Link href={href("/compte")} prefetch={false} className="hover:text-ivory">{dict.nav.account}</Link></li>
          </ul>
        </nav>
        <div>
          <p className="eyebrow !text-champagne">{dict.footer.contact}</p>
          <ul className="mt-5 space-y-2.5 text-[0.9rem] text-ivory/80">
            <li>
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-ivory" dir="ltr">
                WhatsApp · {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="hover:text-ivory">{settings.email}</a>
            </li>
            <li>{locale === "ar" ? "الدار البيضاء، المغرب" : "Casablanca, Maroc"}</li>
          </ul>
        </div>
      </div>
      {/* Decorative wordmark drawn with CSS content: not text for assistive tech. */}
      <div className="container-x" aria-hidden>
        <div className="select-none whitespace-nowrap text-[18vw] font-semibold leading-[0.8] tracking-[-0.06em] text-ivory/[0.06] before:content-['CUZINA']" dir="ltr" />
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-2 py-6 text-[0.78rem] text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} CUZINA. {dict.footer.rights}</p>
          <p>{dict.footer.demo}</p>
        </div>
      </div>
    </footer>
  );
}
