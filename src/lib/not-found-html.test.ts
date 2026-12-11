import { describe, expect, test } from "vitest";
import { notFoundHtml } from "./not-found-html";

const cats = [{ slug: "fours", name: { fr: "Fours & <micro-ondes>", ar: "أفران" } }];

describe("notFoundHtml (CUZ-027)", () => {
  test("FR: lang/dir, title, one noindex, h1, localized links", () => {
    const h = notFoundHtml("fr", cats);
    expect(h).toMatch(/^<!DOCTYPE html><html lang="fr" dir="ltr">/);
    expect(h).toContain("<title>Page introuvable · CUZINA</title>");
    expect(h.match(/name="robots"/g)).toHaveLength(1);
    expect(h).toContain('<meta name="robots" content="noindex"/>');
    expect(h.match(/<h1>/g)).toHaveLength(1);
    expect(h).toContain("<h1>Page introuvable</h1>");
    expect(h).toContain('href="/fr/boutique"');
    expect(h).toContain('href="/fr/categorie/fours"');
    expect(h).toContain("Fours &amp; &lt;micro-ondes&gt;");
  });
  test("AR: rtl, Arabic title and root links", () => {
    const h = notFoundHtml("ar", cats);
    expect(h).toMatch(/^<!DOCTYPE html><html lang="ar" dir="rtl">/);
    expect(h).toContain("<title>الصفحة غير موجودة · CUZINA</title>");
    expect(h).toContain('href="/categorie/fours">أفران</a>');
    expect(h).toContain('href="/guides"');
  });
  test("works without category data (Convex not loaded)", () => {
    expect(notFoundHtml("fr")).not.toContain("<ul>");
  });
});
