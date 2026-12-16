import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import { refreshCard, writeProductChildren } from "./lib/products";
import { catalogBrands } from "../src/data/catalog/brands";
import { catalogCategories } from "../src/data/catalog/categories";
import productsJson from "../src/data/catalog/products.json";
import * as demo from "../src/data/demo-catalog";
import type { Product } from "../src/lib/types";

/**
 * Replaces the fictional demo catalogue by the real one:
 *   npx convex run catalogImport:run
 *
 * Safe to run again: anything that already exists (product by SKU, category, brand, SEO text) is left
 * as it is, so edits made in Admin are never overwritten. Demo products are archived and demo brands
 * hidden, not deleted: both can be shown again from Admin. Orders and customers are never touched.
 */
type ImportProduct = Omit<Product, "id" | "bestSeller" | "compareAtPrice" | "variants" | "hotspots" | "demo" | "updatedAt">;
const catalog = productsJson as unknown as ImportProduct[];
const BATCH = 12;

const bySku = (tail: string) => {
  const p = catalog.find((x) => x.sku === `CUZ-${tail}`);
  if (!p) throw new Error(`catalogue: SKU CUZ-${tail} introuvable`);
  return p.slug;
};

/** Search descriptions of the four buying guides (their visible excerpts are too short for Google). */
const GUIDE_SEO: Record<string, { fr: string; ar: string }> = {
  "choisir-son-refrigerateur": { fr: "Quel volume de réfrigérateur par personne, No Frost ou froid statique, combiné ou multiportes, et les mesures à prendre avant la livraison.", ar: "كم لتراً تحتاج لكل شخص؟ الفرق بين No Frost والتبريد العادي وبين الثلاجة المركبة ومتعددة الأبواب، والمقاسات قبل التوصيل." },
  "choisir-sa-machine-a-laver": { fr: "Combien de kilos pour votre famille, quelle vitesse d'essorage et à quoi sert un moteur inverter : le guide pour choisir son lave-linge au Maroc.", ar: "كم كيلوغراماً تحتاج عائلتك؟ وما سرعة العصر المناسبة وفائدة محرك الإنفرتر؟ دليل بسيط لاختيار غسالة الملابس في المغرب." },
  "climatiseur-quelle-puissance": { fr: "9000, 12000 ou 18000 BTU ? Calculez la puissance de votre climatiseur selon la surface, l'étage et l'exposition au soleil de la pièce.", ar: "9000 أو 12000 أو 18000 BTU؟ احسب قوة المكيف المناسبة حسب مساحة الغرفة والطابق والتعرض للشمس قبل الشراء في المغرب." },
  "chauffe-eau-electrique-ou-gaz": { fr: "Chauffe-eau électrique ou à gaz : litres nécessaires par personne, installation, aération et règles de sécurité à connaître avant d'acheter.", ar: "سخان كهربائي أم بالغاز؟ كم لتراً لكل شخص، شروط التركيب والتهوية وقواعد السلامة التي يجب معرفتها قبل الشراء." },
};

const COLLECTION_TEXT: Record<string, { fr: string; ar: string }> = {
  ete: { fr: "Climatiseurs, ventilateurs et rafraîchisseurs pour les grandes chaleurs.", ar: "مكيفات ومراوح ومبردات هواء لأيام الحر." },
  hiver: { fr: "Chauffages et chauffe-eau pour passer la saison froide.", ar: "مدافئ وسخانات ماء لفصل البرد." },
  ramadan: { fr: "Fours, pétrins, blenders et air fryers pour préparer le ftour.", ar: "أفران وعجانات وخلاطات وقلايات هوائية لتحضير الفطور." },
};

export const structure = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const added = { categories: 0, brands: 0, seo: 0 };
    const oldClimate = "chauffage-climatisation";

    for (const { seo, ...c } of catalogCategories) {
      const row = await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", c.slug)).first();
      const demoRow = demo.categories.find((d) => d.slug === c.slug);
      if (!row) {
        await ctx.db.insert("categories", { ...c, active: true });
        added.categories++;
      } else if (!row.guide && demoRow && row.description.fr === demoRow.description.fr) {
        // Still the untouched demo department: bring it to the real catalogue.
        await ctx.db.patch(row._id, { ...c, active: row.active });
        added.categories++;
      }
      const path = `/categorie/${c.slug}`;
      if (!(await ctx.db.query("seoMeta").withIndex("by_path", (q) => q.eq("path", path)).first())) {
        await ctx.db.insert("seoMeta", { path, title: seo.title, description: seo.description, noindex: false, updatedAt: now });
        added.seo++;
      }
    }
    for (const [slug, description] of Object.entries(GUIDE_SEO)) {
      const path = `/guides/${slug}`;
      if (await ctx.db.query("seoMeta").withIndex("by_path", (q) => q.eq("path", path)).first()) continue;
      await ctx.db.insert("seoMeta", { path, description, noindex: false, updatedAt: now });
      added.seo++;
    }
    const climate = await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", oldClimate)).first();
    if (climate?.active) await ctx.db.patch(climate._id, { active: false });
    for (const prefix of ["", "/fr"]) {
      const from = `${prefix}/categorie/${oldClimate}`;
      if (!(await ctx.db.query("redirects").withIndex("by_from", (q) => q.eq("from", from)).first()))
        await ctx.db.insert("redirects", { from, to: `${prefix}/categorie/climatiseurs`, statusCode: 301 });
    }
    for (const post of await ctx.db.query("posts").collect())
      if (post.category === oldClimate) await ctx.db.patch(post._id, { category: "climatiseurs" });

    for (const b of catalogBrands) {
      if (await ctx.db.query("brands").withIndex("by_slug", (q) => q.eq("slug", b.slug)).first()) continue;
      await ctx.db.insert("brands", { ...b, description: { fr: "", ar: "" }, demo: false, active: true });
      added.brands++;
    }

    // Home: texts and links that only made sense with the demo products.
    for (const c of await ctx.db.query("collections").collect()) {
      const before = demo.collections.find((d) => d.slug === c.slug);
      if (before && c.text.fr === before.text.fr && COLLECTION_TEXT[c.slug]) await ctx.db.patch(c._id, { text: COLLECTION_TEXT[c.slug] });
    }
    const demoSlugs = new Set(demo.products.map((p) => p.slug));
    for (const s of await ctx.db.query("homeSections").collect()) {
      if (s.key === "story" && s.enabled) await ctx.db.patch(s._id, { enabled: false });
      if (s.key === "kitchen" && s.items?.some((i) => demoSlugs.has(i.split(":")[1])))
        await ctx.db.patch(s._id, {
          items: [`fridge:${bySku("8ARRMP")}`, `oven:${bySku("8BB6TS")}`, `dishwasher:${bySku("8AW0V2")}`, `airfryer:${bySku("8JWKKW")}`, `mixer:${bySku("8B2W5H")}`],
        });
    }
    const site = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).first();
    if (site && site.value?.announcement?.fr === demo.settings.announcement.fr)
      await ctx.db.patch(site._id, { value: { ...site.value, announcement: { fr: "", ar: "" } }, updatedAt: now });
    return added;
  },
});

export const batch = internalMutation({
  args: { offset: v.number() },
  handler: async (ctx, { offset }) => {
    let added = 0;
    for (const p of catalog.slice(offset, offset + BATCH)) {
      if (await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", p.sku)).first()) continue;
      const slugOwner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
      if (slugOwner) throw new Error(`Adresse déjà utilisée : ${p.slug} (${slugOwner.sku})`);
      const now = Date.now();
      const product: Product = { ...p, id: "", compareAtPrice: null, bestSeller: false, variants: [], hotspots: [], demo: false, updatedAt: now };
      const id = await ctx.db.insert("products", {
        slug: p.slug,
        sku: p.sku,
        modelRef: p.modelRef,
        brand: p.brand,
        category: p.category,
        price: p.price,
        compareAtPrice: null,
        status: p.status,
        isNew: p.isNew ?? false,
        bestSeller: false,
        featured: p.featured ?? false,
        collections: p.collections ?? [],
        attributes: p.attributes as Record<string, number | string>,
        dimensions: p.dimensions,
        warrantyMonths: p.warrantyMonths,
        spin: null,
        demo: false,
        searchText: "",
        updatedAt: now,
      });
      await writeProductChildren(ctx, id, product);
      await refreshCard(ctx, id);
      added++;
    }
    return added;
  },
});

/**
 * Re-applies the texts, specs, photos and address of ONE product after a correction in products.json:
 *   npx convex run catalogImport:correct '{"sku":"CUZ-XXXXXX"}'
 * Price, stock, status and home flags are kept as they are in Admin. A changed address is redirected.
 */
export const correct = internalMutation({
  args: { sku: v.string() },
  handler: async (ctx, { sku }) => {
    const p = catalog.find((x) => x.sku === sku);
    const row = await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", sku)).first();
    if (!p || !row) throw new Error(`Produit introuvable : ${sku}`);
    const owner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
    if (owner && owner._id !== row._id) throw new Error(`Adresse déjà utilisée : ${p.slug}`);
    const stock = (await ctx.db.query("inventory").withIndex("by_product", (q) => q.eq("productId", row._id)).collect()).find((s) => s.sku === sku)?.stock ?? 0;
    const now = Date.now();
    await ctx.db.patch(row._id, {
      slug: p.slug,
      modelRef: p.modelRef,
      attributes: p.attributes as Record<string, number | string>,
      dimensions: p.dimensions,
      warrantyMonths: p.warrantyMonths,
      updatedAt: now,
    });
    await writeProductChildren(ctx, row._id, { ...p, id: "", stock, variants: [], hotspots: [], demo: false, updatedAt: now });
    await refreshCard(ctx, row._id);
    if (row.slug !== p.slug)
      for (const prefix of ["", "/fr"]) {
        const from = `${prefix}/produit/${row.slug}`;
        if (!(await ctx.db.query("redirects").withIndex("by_from", (q) => q.eq("from", from)).first()))
          await ctx.db.insert("redirects", { from, to: `${prefix}/produit/${p.slug}`, statusCode: 301 });
      }
    return { from: row.slug, to: p.slug, price: row.price, stock };
  },
});

/** Last step, once every real product is in: the shop is never empty in between. */
export const retireDemo = internalMutation({
  args: {},
  handler: async (ctx) => {
    let archived = 0;
    for (const p of await ctx.db.query("products").withIndex("by_status", (q) => q.eq("status", "active")).collect())
      if (p.demo) {
        await ctx.db.patch(p._id, { status: "archived", updatedAt: Date.now() });
        archived++;
      }
    for (const b of await ctx.db.query("brands").collect()) if (b.demo && b.active) await ctx.db.patch(b._id, { active: false });
    const coupon = await ctx.db.query("coupons").withIndex("by_code", (q) => q.eq("code", "DEMO5")).first();
    if (coupon?.active) await ctx.db.patch(coupon._id, { active: false });
    return archived;
  },
});

type Report = { structure: { categories: number; brands: number; seo: number }; products: number; total: number; demoArchived: number };

export const run = internalAction({
  args: {},
  handler: async (ctx): Promise<Report> => {
    const structureReport: Report["structure"] = await ctx.runMutation(internal.catalogImport.structure, {});
    let products = 0;
    for (let offset = 0; offset < catalog.length; offset += BATCH) products += await ctx.runMutation(internal.catalogImport.batch, { offset });
    const demoArchived: number = await ctx.runMutation(internal.catalogImport.retireDemo, {});
    return { structure: structureReport, products, total: catalog.length, demoArchived };
  },
});
