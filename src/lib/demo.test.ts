import { describe, expect, it, vi } from "vitest";
import * as demo from "@/data/demo-catalog";
import type { Product } from "./types";
import { isDemo, withoutDemo } from "./demo";

const realProduct: Product = { ...demo.products[0], slug: "real-frigo-x1", demo: false };
const realBrand = { ...demo.brands[0], slug: "real-brand", demo: false };
const tinyBrand = { ...demo.brands[0], slug: "tiny-brand", demo: false };
const branded: Product[] = [
  { ...realProduct, slug: "real-a", brand: "real-brand" },
  { ...realProduct, slug: "real-b", brand: "real-brand" },
  { ...realProduct, slug: "real-c", brand: "tiny-brand" },
];

vi.mock("@/server/catalog", () => ({
  getBootstrap: async () => ({ categories: demo.categories, brands: [...demo.brands, realBrand, tinyBrand] }),
  getProducts: async () => [...demo.products, realProduct, ...branded],
  getPosts: async () => [],
}));

describe("demo filter", () => {
  it("flags only demo: true", () => {
    expect(isDemo({ demo: true })).toBe(true);
    expect(isDemo({ demo: false })).toBe(false);
    expect(isDemo({})).toBe(false);
  });

  it("keeps real items and drops demo ones", () => {
    expect(withoutDemo([...demo.products, realProduct]).map((p) => p.slug)).toEqual([realProduct.slug]);
    expect(withoutDemo([...demo.brands, realBrand]).map((b) => b.slug)).toEqual([realBrand.slug]);
  });
});

describe("sitemap", () => {
  it("leaves out demo products and demo brands in every locale, keeps real ones and categories", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => e.url);
    for (const p of demo.products) expect(urls.some((u) => u.endsWith(`/produit/${p.slug}`))).toBe(false);
    for (const b of demo.brands) expect(urls.some((u) => u.endsWith(`/marques/${b.slug}`))).toBe(false);
    expect(urls.filter((u) => u.endsWith(`/produit/${realProduct.slug}`))).toHaveLength(2);
    expect(urls.filter((u) => u.endsWith(`/marques/${realBrand.slug}`))).toHaveLength(2);
    // A brand with a single product repeats that product page: noindex, so not in the sitemap.
    expect(urls.some((u) => u.endsWith(`/marques/${tinyBrand.slug}`))).toBe(false);
    expect(urls.filter((u) => u.includes("/categorie/"))).toHaveLength(demo.categories.length * 2);
  });
});
