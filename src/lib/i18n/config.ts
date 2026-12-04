export const locales = ["ar", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export const isLocale = (value: string | undefined | null): value is Locale =>
  value === "ar" || value === "fr";

export const dir = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
export const hreflang: Record<Locale, string> = { ar: "ar-MA", fr: "fr-MA" };

/**
 * Public URL for a path in a locale. Arabic lives at the root, French under /fr.
 * `path` is the locale-neutral path, e.g. "/produit/frigo".
 */
export function localePath(locale: Locale, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "ar") return clean;
  return clean === "/" ? "/fr" : `/fr${clean}`;
}

/** Splits a public pathname into its locale and locale-neutral path. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    return { locale: "fr", path: pathname.slice(3) || "/" };
  }
  return { locale: "ar", path: pathname || "/" };
}

/** Picks a localized string with a French fallback. */
export type L10n = { fr: string; ar: string };
export const t = (value: L10n | undefined, locale: Locale) => (value ? value[locale] || value.fr : "");
