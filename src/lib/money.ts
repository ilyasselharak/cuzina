import type { Locale } from "./i18n/config";

const fmt = {
  fr: new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }),
  ar: new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }),
};

/** "12 990 DH" / "12 990 د.م." — Latin digits in both locales (Moroccan convention). */
export function formatMAD(amount: number, locale: Locale) {
  const n = fmt[locale].format(Math.round(amount));
  return locale === "ar" ? `${n} د.م.` : `${n} DH`;
}

/** A discount is genuine only if a strictly higher previous price was recorded. */
export function genuineDiscount(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return null;
  const pct = Math.round(((compareAt - price) / compareAt) * 100);
  return pct >= 1 ? { compareAt, pct, saved: compareAt - price } : null;
}
