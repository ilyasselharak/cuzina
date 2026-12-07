import type { Metadata } from "next";
import { localePath, type Locale } from "./i18n/config";
import { absoluteUrl, SITE } from "./site";

type MetaInput = {
  locale: Locale;
  /** Locale-neutral path, e.g. "/produit/slug". */
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  /** Overrides the self-referencing canonical (admin "canonical URL"). */
  canonical?: string | null;
  type?: "website" | "article";
  /** Title is already complete (no "· CUZINA" layout template). */
  absoluteTitle?: boolean;
  /** Paginated listing page; N ≥ 2 adds `?page=N` to canonical, hreflang and og:url. */
  page?: number;
};

/** Self-referencing canonical + reciprocal ar-MA / fr-MA hreflang on every public page. */
export function buildMetadata({ locale, path, title, description, image, noindex, canonical, type = "website", absoluteTitle, page }: MetaInput): Metadata {
  const qs = page && page >= 2 ? `?page=${page}` : "";
  const ar = absoluteUrl(localePath("ar", path)) + qs;
  const fr = absoluteUrl(localePath("fr", path)) + qs;
  const self = locale === "ar" ? ar : fr;
  const img = image ? absoluteUrl(image) : absoluteUrl("/opengraph-image");
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonical || self,
      languages: { "ar-MA": ar, "fr-MA": fr, "x-default": ar },
    },
    openGraph: {
      type,
      url: self,
      siteName: SITE.name,
      title,
      description,
      locale: locale === "ar" ? "ar_MA" : "fr_MA",
      alternateLocale: locale === "ar" ? ["fr_MA"] : ["ar_MA"],
      images: [{ url: img, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [img] },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

export const truncate = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`);
