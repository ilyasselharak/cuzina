import { describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./catalog", () => ({
  getSeoOverrides: async () => [
    { path: "/boutique", title: { fr: "Boutique électroménager Maroc", ar: "" }, description: { fr: "", ar: "وصف المتجر من الإدارة" }, noindex: false },
    { path: "/fr/produit/k17/", title: { fr: "", ar: "" }, noindex: true },
  ],
}));

const { pageMetadata } = await import("./metadata");

describe("pageMetadata applies admin seoMeta overrides", () => {
  test("override title wins (templated), empty description falls back", async () => {
    const m = await pageMetadata({ locale: "fr", path: "/boutique", title: "Fallback", description: "Desc FR", absoluteTitle: true });
    expect(m.title).toBe("Boutique électroménager Maroc");
    expect(m.description).toBe("Desc FR");
    expect(m.robots).toMatchObject({ index: true });
  });
  test("AR: empty title falls back, description overridden", async () => {
    const m = await pageMetadata({ locale: "ar", path: "/boutique", title: "عنوان", description: "وصف", absoluteTitle: true });
    expect(m.title).toEqual({ absolute: "عنوان" });
    expect(m.description).toBe("وصف المتجر من الإدارة");
  });
  test("noindex override, path saved with /fr prefix and trailing slash", async () => {
    const m = await pageMetadata({ locale: "ar", path: "/produit/k17", title: "t", description: "d" });
    expect(m.robots).toEqual({ index: false, follow: true });
  });
  test("page N keeps the override and adds the page suffix + self canonical", async () => {
    const m = await pageMetadata({ locale: "fr", path: "/boutique", title: "Fallback", description: "d", page: 2 });
    expect(m.title).toBe("Boutique électroménager Maroc – page 2");
    expect(String(m.alternates?.canonical)).toMatch(/\/fr\/boutique\?page=2$/);
  });
  test("no override: unchanged", async () => {
    const m = await pageMetadata({ locale: "fr", path: "/offres", title: "Offres", description: "d" });
    expect(m.title).toBe("Offres");
  });
});
