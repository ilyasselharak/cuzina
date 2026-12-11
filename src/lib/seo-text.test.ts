import { describe, expect, test } from "vitest";
import * as demo from "@/data/demo-catalog";
import { locales } from "./i18n/config";
import { buildMetadata } from "./seo";
import {
  applySeoOverride,
  canonicalPage,
  cutAtWord,
  DESC_MAX,
  DESC_MIN,
  findSeoOverride,
  fitTitle,
  nameHasModel,
  normalizeSeoPath,
  pagedTitle,
  productDescription,
  productLabel,
  productTitle,
  TITLE_MAX,
  type ProductSeoInput,
} from "./seo-text";

const brandName = new Map(demo.brands.map((b) => [b.slug, b.name]));
const inputs: (ProductSeoInput & { slug: string })[] = demo.products.map((p) => ({
  slug: p.slug,
  name: p.name,
  short: p.short,
  modelRef: p.modelRef,
  brandName: brandName.get(p.brand) ?? "",
  price: p.price,
  warrantyMonths: p.warrantyMonths,
}));
const k17 = inputs.find((p) => p.modelRef === "K17")!;

describe("cutAtWord", () => {
  test("never cuts mid-word", () => {
    expect(cutAtWord("Réfrigérateur multiportes", 18)).toBe("Réfrigérateur");
    expect(cutAtWord("un deux trois", 9, true)).toBe("un deux…");
    expect(cutAtWord("court", 10)).toBe("court");
  });
});

describe("model reference", () => {
  test("detects the model already in the name, variants included", () => {
    expect(nameHasModel("Bouilloire K17", "K17")).toBe(true);
    expect(nameHasModel("Réfrigérateur NF640 Édition Forêt", "NF640-FG")).toBe(true);
    expect(nameHasModel("Barre de son SB2.1", "SB21")).toBe(true);
    expect(nameHasModel("Congélateur coffre NC300", "NC300C")).toBe(true);
    expect(nameHasModel("Bouilloire inox", "K17")).toBe(false);
  });
  test("label adds the brand, not a repeated model", () => {
    expect(productLabel(k17, "fr")).toBe("Bouilloire K17 Maison Volta");
    expect(productLabel({ ...k17, name: { fr: "Bouilloire inox", ar: "غلاية" } }, "fr")).toBe("Bouilloire inox K17 Maison Volta");
  });
});

describe("productTitle", () => {
  test("K17 example", () => {
    expect(productTitle(k17, "fr")).toBe("Bouilloire K17 Maison Volta – prix Maroc · CUZINA");
    expect(productTitle(k17, "ar")).toBe("غلاية K17 Maison Volta – السعر في المغرب · CUZINA");
  });
  test("drops store name, then price phrase, when too long", () => {
    const mid = { ...k17, name: { fr: "Réfrigérateur multiportes inox NF640", ar: "x" }, modelRef: "NF640", brandName: "Nordvik" };
    expect(productTitle(mid, "fr")).toBe("Réfrigérateur multiportes inox NF640 Nordvik – prix Maroc");
    const long = { ...mid, name: { fr: "Réfrigérateur américain multiportes NF640", ar: "x" } };
    expect(productTitle(long, "fr")).toBe("Réfrigérateur américain multiportes NF640 Nordvik · CUZINA");
    const longer = { ...long, name: { fr: "Réfrigérateur américain multiportes inox NF640 No Frost", ar: "x" } };
    expect(productTitle(longer, "fr")).toBe("Réfrigérateur américain multiportes inox NF640 No Frost");
    const huge = { ...long, name: { fr: "Réfrigérateur américain multiportes inox brossé NF640 No Frost total", ar: "x" } };
    const t = productTitle(huge, "fr");
    expect(t.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(huge.name.fr.startsWith(t) && huge.name.fr[t.length] === " ").toBe(true);
  });
  test.each(locales)("every catalogue title ≤60, unique, no repeated model (%s)", (locale) => {
    const titles = inputs.map((p) => productTitle(p, locale));
    for (const t of titles) expect(t.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(new Set(titles).size).toBe(titles.length);
    for (const p of inputs) expect(productTitle(p, locale)).not.toContain(`— ${p.modelRef}`);
  });
});

describe("productDescription", () => {
  test("K17 example (FR)", () => {
    const d = productDescription(k17, "fr");
    expect(d).toBe("Bouilloire K17 Maison Volta – 1,7 L, 2200 W, finition champagne. Prix : 590 DH. Garantie 24 mois. Livraison partout au Maroc, paiement à la livraison.");
  });
  test.each(locales)("every catalogue description is 140–160, unique, ends with delivery (%s)", (locale) => {
    const descs = inputs.map((p) => productDescription(p, locale));
    for (const d of descs) {
      expect(d.length).toBeGreaterThanOrEqual(DESC_MIN);
      expect(d.length).toBeLessThanOrEqual(DESC_MAX);
    }
    expect(new Set(descs).size).toBe(descs.length);
    const tail = locale === "fr" ? "Livraison partout au Maroc, paiement à la livraison." : "توصيل إلى جميع أنحاء المغرب والدفع عند الاستلام.";
    for (const d of descs) expect(d).toContain(tail);
  });
  test("no price when the record has none", () => {
    const d = productDescription({ ...k17, price: null }, "fr");
    expect(d).not.toMatch(/Prix|DH/);
    expect(d.length).toBeLessThanOrEqual(DESC_MAX);
  });
  test("long benefit is cut at a word boundary and stays ≤160", () => {
    const long = { ...k17, short: { fr: "Une bouilloire ".repeat(20), ar: "غلاية ".repeat(30) } };
    for (const l of locales) {
      const d = productDescription(long, l);
      expect(d.length).toBeLessThanOrEqual(DESC_MAX);
      expect(d).toMatch(/… /);
    }
  });
});

describe("admin overrides", () => {
  const overrides = [
    { path: "/produit/maison-volta-bouilloire-mk17-champagne", title: { fr: "Bouilloire K17 – titre admin", ar: "" }, description: { fr: "", ar: "وصف" }, noindex: false },
    { path: "/fr/boutique/", noindex: true },
  ];
  test("paths are locale-neutral", () => {
    expect(normalizeSeoPath("/fr/boutique/?page=2")).toBe("/boutique");
    expect(normalizeSeoPath("/fr")).toBe("/");
    expect(normalizeSeoPath("/ar/produit/x")).toBe("/produit/x");
    expect(normalizeSeoPath("/français")).toBe("/français");
    expect(findSeoOverride(overrides, "/boutique")?.noindex).toBe(true);
  });
  test("override fields win, empty ones fall back", () => {
    const base = { title: "Fallback", description: "Desc", absoluteTitle: true };
    const o = findSeoOverride(overrides, "/produit/maison-volta-bouilloire-mk17-champagne");
    expect(applySeoOverride(base, o, "fr")).toEqual({ title: "Bouilloire K17 – titre admin", description: "Desc", noindex: false, absoluteTitle: false });
    expect(applySeoOverride(base, o, "ar")).toEqual({ title: "Fallback", description: "وصف", noindex: false, absoluteTitle: true });
    expect(applySeoOverride(base, undefined, "fr")).toBe(base);
  });
  test("admin noindex adds noindex but never removes the page's own", () => {
    expect(applySeoOverride({ title: "t", description: "d" }, findSeoOverride(overrides, "/boutique"), "fr").noindex).toBe(true);
    expect(applySeoOverride({ title: "t", description: "d", noindex: true }, { path: "/x", noindex: false }, "fr").noindex).toBe(true);
  });
});

describe("pagination canonical", () => {
  test("canonicalPage", () => {
    expect(canonicalPage({}, 34, 24)).toBe(1);
    expect(canonicalPage({ page: "2" }, 34, 24)).toBe(2);
    expect(canonicalPage({ page: "9" }, 34, 24)).toBe(2);
    expect(canonicalPage({ page: "abc" }, 34, 24)).toBe(1);
    expect(canonicalPage({ page: "2", brand: "sora" }, 34, 24)).toBe(1);
  });
  test("buildMetadata self-canonical and hreflang include ?page=N", () => {
    const m = buildMetadata({ locale: "fr", path: "/boutique", title: "t", description: "d", page: 2 });
    expect(String(m.alternates?.canonical)).toMatch(/\/fr\/boutique\?page=2$/);
    const langs = m.alternates?.languages as Record<string, string>;
    expect(langs["ar-MA"]).toMatch(/[^r]\/boutique\?page=2$/);
    expect(langs["fr-MA"]).toMatch(/\/fr\/boutique\?page=2$/);
    const p1 = buildMetadata({ locale: "ar", path: "/boutique", title: "t", description: "d", page: 1 });
    expect(String(p1.alternates?.canonical)).toMatch(/\/boutique$/);
  });
  test("absolute title skips the layout template", () => {
    expect(buildMetadata({ locale: "fr", path: "/", title: "T", description: "d", absoluteTitle: true }).title).toEqual({ absolute: "T" });
    expect(buildMetadata({ locale: "fr", path: "/", title: "T", description: "d" }).title).toBe("T");
  });
  test("pagedTitle", () => {
    expect(pagedTitle("Boutique", 1, "fr")).toBe("Boutique");
    expect(pagedTitle("Boutique", 2, "fr")).toBe("Boutique – page 2");
    expect(pagedTitle("المتجر", 3, "ar")).toBe("المتجر – الصفحة 3");
  });
});

describe("fitTitle (CUZ-028)", () => {
  test("keeps the store suffix when the rendered title fits in 60", () => {
    expect(fitTitle("Fours au meilleur prix au Maroc")).toEqual({ title: "Fours au meilleur prix au Maroc", absoluteTitle: false });
  });
  test("drops the store suffix when it would push the title over 60", () => {
    const t = "Chauffage et climatisation au meilleur prix au Maroc"; // 52 + " · CUZINA" = 61
    expect(fitTitle(t)).toEqual({ title: t, absoluteTitle: true });
  });
  test("leaves titles that are too long on their own unchanged (no cut)", () => {
    const t = "Tout l'électroménager — réfrigérateurs, lave-linge, fours, climatiseurs";
    expect(fitTitle(t)).toEqual({ title: t, absoluteTitle: false });
  });
  test("an absolute title stays absolute", () => {
    expect(fitTitle("T", true)).toEqual({ title: "T", absoluteTitle: true });
  });
});
