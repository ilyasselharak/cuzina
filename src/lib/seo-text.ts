import type { L10n, Locale } from "./i18n/config";
import { formatMAD } from "./money";

/**
 * SEO text rules in one place (CUZ-003 / CUZ-004 / CUZ-005 / CUZ-011):
 * - fallback product titles and meta descriptions,
 * - admin `seoMeta` overrides (per locale-neutral path),
 * - the page number used for self-referencing canonicals on paginated listings.
 * Pure functions only, so they are unit-tested without Next or Convex.
 */

export const TITLE_MAX = 60;
export const DESC_MIN = 140;
export const DESC_MAX = 160;
export const STORE_SUFFIX = " · CUZINA";

/** Cut at the last word boundary that fits `max` (never mid-word). Adds "…" when `ellipsis`. */
export function cutAtWord(s: string, max: number, ellipsis = false): string {
  const text = s.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const room = ellipsis ? max - 1 : max;
  const slice = text.slice(0, room + 1);
  const at = slice.lastIndexOf(" ");
  const cut = (at > 0 ? slice.slice(0, at) : text.slice(0, room)).replace(/[\s,;:–—-]+$/, "");
  return ellipsis ? `${cut}…` : cut;
}

const alnum = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

/**
 * True when the product name already carries the model reference, also for variant refs:
 * "Bouilloire K17" / K17, "Réfrigérateur NF640 Édition Forêt" / NF640-FG, "Barre de son SB2.1" / SB21.
 */
export function nameHasModel(name: string, modelRef: string): boolean {
  const model = alnum(modelRef);
  if (!model) return true;
  if (alnum(name).includes(model)) return true;
  return name
    .split(/\s+/)
    .map(alnum)
    .some((t) => t.length >= 3 && /\d/.test(t) && (model.startsWith(t) || t.startsWith(model)));
}

const hasWord = (haystack: string, needle: string) => alnum(haystack).includes(alnum(needle));

export type ProductSeoInput = {
  name: L10n;
  short: L10n;
  modelRef: string;
  /** Brand display name (not the slug); empty when unknown. */
  brandName: string;
  /** Live price from the product record, in MAD. */
  price?: number | null;
  warrantyMonths?: number | null;
};

/** "{name} {brand}" (+ model only when the name does not already carry it). */
export function productLabel(p: ProductSeoInput, locale: Locale): string {
  const name = p.name[locale].trim();
  const parts = [name];
  if (!nameHasModel(name, p.modelRef)) parts.push(p.modelRef.trim());
  if (p.brandName && !hasWord(name, p.brandName)) parts.push(p.brandName.trim());
  return parts.join(" ").replace(/\s+/g, " ");
}

const PRICE_PHRASE: Record<Locale, string> = { fr: " – prix Maroc", ar: " – السعر في المغرب" };

/**
 * Fallback product <title>, already complete (render it as an absolute title):
 * "{name} {brand} – prix Maroc · CUZINA", dropping the store name, then the price phrase,
 * when they do not fit in 60 characters. Never cut mid-word.
 */
export function productTitle(p: ProductSeoInput, locale: Locale): string {
  const label = productLabel(p, locale);
  const candidates = [`${label}${PRICE_PHRASE[locale]}${STORE_SUFFIX}`, `${label}${PRICE_PHRASE[locale]}`, `${label}${STORE_SUFFIX}`, label];
  return candidates.find((c) => c.length <= TITLE_MAX) ?? cutAtWord(label, TITLE_MAX);
}

const DELIVERY: Record<Locale, string> = {
  fr: "Livraison partout au Maroc, paiement à la livraison.",
  ar: "توصيل إلى جميع أنحاء المغرب والدفع عند الاستلام.",
};
/** Longest first; the first one that keeps the text within 160 characters is used. */
const ORDER_LINES: Record<Locale, string[]> = {
  fr: ["Commandez en ligne sur CUZINA.", "Sur CUZINA."],
  ar: ["اطلبه الآن عبر الإنترنت من متجر CUZINA.", "اطلبه من CUZINA."],
};

const sentence = (s: string) => {
  const t = s.replace(/\s+/g, " ").trim();
  return !t || /[.!?؟…]$/.test(t) ? t : `${t}.`;
};

function priceLine(price: number, locale: Locale) {
  if (locale === "fr") return `Prix : ${formatMAD(price, "fr")}.`;
  return `السعر: ${formatMAD(price, "fr").replace(/\s?DH$/, "")} درهم.`;
}

const warrantyLine = (months: number, locale: Locale) => (locale === "fr" ? `Garantie ${months} mois.` : `ضمان ${months} شهراً.`);

/**
 * Fallback product meta description, 140–160 characters when the record allows it:
 * "{name} {brand} – {short}. [Prix : N DH.] [Garantie N mois.] Livraison partout au Maroc,
 * paiement à la livraison." Optional facts come only from the product record and are added
 * while the text is under 140 and stays within 160. The benefit is cut at a word boundary
 * if the required parts alone are too long.
 */
export function productDescription(p: ProductSeoInput, locale: Locale): string {
  const label = productLabel(p, locale);
  const delivery = DELIVERY[locale];
  const optional: string[][] = [];
  if (typeof p.price === "number" && p.price > 0) optional.push([priceLine(p.price, locale)]);
  if (p.warrantyMonths && p.warrantyMonths > 0) optional.push([warrantyLine(p.warrantyMonths, locale)]);
  optional.push(ORDER_LINES[locale]);

  const head = (benefit: string) => (benefit ? `${label} – ${benefit}` : sentence(label));
  let benefit = sentence(p.short[locale]);
  const room = DESC_MAX - `${label} –  ${delivery}`.length;
  if (benefit.length > room) benefit = room > 10 ? cutAtWord(benefit, room, true) : "";

  const extras: string[] = [];
  const build = () => [head(benefit), ...extras, delivery].join(" ");
  for (const alternatives of optional) {
    if (build().length >= DESC_MIN) break;
    for (const line of alternatives) {
      extras.push(line);
      if (build().length <= DESC_MAX) break;
      extras.pop();
    }
  }
  const out = build();
  return out.length <= DESC_MAX ? out : cutAtWord(out, DESC_MAX, true);
}

// Admin overrides (Convex table `seoMeta`) ------------------------------------------------------

export type SeoOverride = { path: string; title?: L10n; description?: L10n; noindex: boolean };

/** Locale-neutral, query-free, no trailing slash: "/fr/boutique/?x" → "/boutique", "/ar" → "/". */
export function normalizeSeoPath(path: string): string {
  let p = (path || "/").trim().split(/[?#]/)[0] || "/";
  try {
    p = decodeURI(p);
  } catch {
    // keep the raw path
  }
  if (!p.startsWith("/")) p = `/${p}`;
  p = p.replace(/^\/(fr|ar)(?=\/|$)/, "") || "/";
  p = p.replace(/\/+$/, "") || "/";
  return p.toLowerCase();
}

export function findSeoOverride(overrides: SeoOverride[], path: string): SeoOverride | undefined {
  const key = normalizeSeoPath(path);
  return overrides.find((o) => normalizeSeoPath(o.path) === key);
}

export type SeoFields = { title: string; description: string; noindex?: boolean; absoluteTitle?: boolean };

/**
 * Admin override wins field by field; an empty override field keeps the fallback.
 * `noindex` from the admin can add noindex, never remove a noindex the page sets itself.
 * An admin title is rendered through the layout template ("… · CUZINA"), like the product SEO title.
 */
export function applySeoOverride(base: SeoFields, override: SeoOverride | undefined, locale: Locale): SeoFields {
  if (!override) return base;
  const title = override.title?.[locale]?.trim();
  const description = override.description?.[locale]?.trim();
  return {
    title: title || base.title,
    description: description || base.description,
    noindex: Boolean(base.noindex || override.noindex),
    absoluteTitle: title ? false : base.absoluteTitle,
  };
}

// Pagination (CUZ-011) -------------------------------------------------------------------------

type Params = Record<string, string | string[] | undefined>;

/**
 * Page number for the canonical of a paginated listing: N ≥ 2 only on a clean `?page=N` URL
 * (filtered/sorted URLs are noindex and keep the page-1 canonical). Clamped to the last page,
 * which is what the listing renders for an out-of-range page.
 */
export function canonicalPage(sp: Params, totalItems: number, pageSize: number): number {
  const keys = Object.keys(sp).filter((k) => sp[k] !== undefined);
  if (keys.some((k) => k !== "page")) return 1;
  const raw = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const pages = Math.max(1, Math.ceil(totalItems / pageSize));
  return Math.min(Math.max(1, Number(raw)), pages);
}

/** "Titre – page 2" / "العنوان – الصفحة 2" so page N does not repeat page 1's title. */
export function pagedTitle(title: string, page: number, locale: Locale): string {
  if (page < 2) return title;
  return `${title} – ${locale === "ar" ? "الصفحة" : "page"} ${page}`;
}

// Rendered title length (CUZ-028) --------------------------------------------------------------

/**
 * Same rule as `productTitle`, for titles that go through the layout template "%s · CUZINA":
 * keep the store name when the rendered title fits in 60 characters, otherwise render the title
 * alone (absolute). A title that is too long even without the store name is left as it is
 * (never cut here: its wording is fixed in its own task or in Admin → SEO).
 */
export function fitTitle(title: string, absoluteTitle?: boolean): { title: string; absoluteTitle: boolean } {
  if (absoluteTitle) return { title, absoluteTitle: true };
  return { title, absoluteTitle: `${title}${STORE_SUFFIX}`.length > TITLE_MAX && title.length <= TITLE_MAX };
}
