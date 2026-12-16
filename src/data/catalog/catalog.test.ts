import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { productDescription, productTitle } from "@/lib/seo-text";
import type { Product } from "@/lib/types";
import { catalogBrands } from "./brands";
import { catalogCategories } from "./categories";
import json from "./products.json";

const products = json as unknown as Product[];
const brand = new Map(catalogBrands.map((b) => [b.slug, b.name]));
const cats = new Set<string>(catalogCategories.map((c) => c.slug));

describe("real catalogue", () => {
  it("has unique SKUs and addresses, a known brand and category, and a whole price", () => {
    expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    for (const p of products) {
      expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(brand.has(p.brand), p.brand).toBe(true);
      expect(cats.has(p.category), p.category).toBe(true);
      expect(Number.isInteger(p.price) && p.price > 0, p.slug).toBe(true);
    }
  });

  it("fills every department", () => {
    for (const c of catalogCategories) {
      expect(products.some((p) => p.category === c.slug && p.status === "active"), c.slug).toBe(true);
      expect(existsSync(`public${c.image}`), c.image).toBe(true);
    }
  });

  it("ships every photo and both languages", () => {
    for (const p of products) {
      expect(p.images.length).toBeGreaterThan(0);
      for (const i of p.images) expect(existsSync(`public${i.src}`), i.src).toBe(true);
      for (const text of [p.name, p.short, p.description, ...p.faq.flatMap((f) => [f.q, f.a]), ...p.specs.flatMap((s) => [s.label, s.value])]) {
        expect(text.fr.trim(), p.slug).not.toBe("");
        expect(text.ar.trim(), p.slug).not.toBe("");
      }
      expect(p.description.ar).toMatch(/[؀-ۿ]/);
    }
  });

  it("never mentions another shop and gives unique titles of 60 characters or less", () => {
    expect(JSON.stringify(json)).not.toMatch(/darna/i);
    for (const locale of ["fr", "ar"] as const) {
      const live = products.filter((p) => p.status === "active").map((p) => ({ ...p, brandName: brand.get(p.brand)! }));
      const titles = live.map((p) => productTitle(p, locale));
      for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(60);
      expect(new Set(titles).size).toBe(titles.length);
      const descriptions = live.map((p) => productDescription(p, locale));
      for (const d of descriptions) expect(d.length, d).toBeLessThanOrEqual(160);
      expect(new Set(descriptions).size).toBe(descriptions.length);
    }
  });
});
