"use client";

import { createContext, useContext } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { localePath, type L10n, type Locale } from "@/lib/i18n/config";

type I18n = { locale: Locale; dict: Dictionary; href: (path: string) => string; t: (v: L10n | undefined) => string };

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dictionary; children: React.ReactNode }) {
  const value: I18n = {
    locale,
    dict,
    href: (path) => localePath(locale, path),
    t: (v) => (v ? v[locale] || v.fr : ""),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n outside I18nProvider");
  return v;
}
