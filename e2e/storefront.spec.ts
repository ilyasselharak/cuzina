import { expect, test } from "@playwright/test";

const PRODUCT = "/fr/produit/sora-air-fryer-sf55-noir";

test.describe("storefront", () => {
  test("Arabic home is served at the root in RTL with hreflang pairs", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("بيتك");
    await expect(page.locator('link[hreflang="fr-MA"]')).toHaveAttribute("href", /\/fr$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
  });

  test("French home under /fr and /ar redirects to the root", async ({ page, request }) => {
    await page.goto("/fr");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Votre maison. Autrement.");
    const res = await request.get("/ar/boutique", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/boutique$/);
  });

  test("product page renders server-side with Product JSON-LD and no fake rating", async ({ page }) => {
    await page.goto(PRODUCT);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Air fryer AF5.5");
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const product = ld.map((s) => JSON.parse(s)).flat().find((d) => d["@type"] === "Product");
    expect(product.offers.priceCurrency).toBe("MAD");
    expect(product.aggregateRating).toBeUndefined();
    await expect(page.getByText("Produit de démonstration").first()).toBeVisible();
  });

  test("Darija search finds fridges", async ({ page }) => {
    await page.goto("/fr/recherche?q=tlaja");
    await expect(page.getByRole("link", { name: /Réfrigérateur multiportes NF640/ }).first()).toBeVisible();
  });

  test("category filters narrow results and mark the URL noindex", async ({ page }) => {
    const res = await page.goto("/fr/categorie/machines-a-laver?a_capacityKg=9");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator("#main").getByText("1 produit", { exact: true }).first()).toBeVisible();
  });

  test("guest checkout places a cash-on-delivery order", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "order creation runs once");
    await page.goto(PRODUCT);
    await page.getByRole("button", { name: "Ajouter au panier" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("link", { name: "Commander", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Commande" })).toBeVisible();
    await page.getByRole("button", { name: /Confirmer la commande/ }).click();
    await expect(page.getByText("Indiquez votre nom complet.")).toBeVisible();
    await page.getByLabel("Nom complet").fill("Client Test E2E");
    await page.getByLabel("Téléphone").fill("0612345678");
    await page.locator("#co-city").selectOption("casablanca");
    await page.getByLabel("Adresse de livraison").fill("12 rue du Test, Maarif");
    await page.getByRole("button", { name: /Confirmer la commande/ }).click();
    await expect(page.getByText("votre commande est enregistrée")).toBeVisible();
    await expect(page.getByText(/CZ\d{2}-\d+/)).toBeVisible();
  });

  test("admin requires a session", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/fr\/connexion\?next=%2Fadmin/);
  });

  test("robots and sitemap are public", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("OAI-SearchBot");
    expect(robots).toContain("Disallow: /admin");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain('hreflang="ar-MA"');
    expect(sitemap).toContain("/fr/produit/");
  });
});
