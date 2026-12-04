/**
 * Renders CUZINA catalogue imagery from the parametric 3D models.
 *
 *   npm run dev -- -p 3100   (in another terminal)
 *   node scripts/render-assets.mjs [--only=slug1,slug2] [--views=front,angle] [--base=http://localhost:3100]
 *
 * Output: public/images/products/<slug>/{studio-front,studio-angle,studio-open,lifestyle}.webp,
 * spin/NN.webp for spin products, categories/*.webp, hero/*.webp, collections/*.webp.
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const base = args.base ?? "http://localhost:3100";
const only = args.only?.split(",");
const views = args.views?.split(",") ?? ["front", "angle", "open", "lifestyle", "spin", "category", "hero"];
const root = path.resolve("public/images");

const catalog = await (await fetch(`${base}/studio/catalog.json`)).json();

const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();

async function shot(query, out, { quality = 82, width } = {}) {
  await page.goto(`${base}/studio?${query}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__studioReady === true, null, { timeout: 60_000 });
  await page.waitForTimeout(150);
  const buf = await page.locator("#stage canvas").screenshot({ type: "png" });
  await mkdir(path.dirname(out), { recursive: true });
  let img = sharp(buf);
  if (width) img = img.resize({ width });
  await writeFile(out, await img.webp({ quality, effort: 5 }).toBuffer());
  process.stdout.write(".");
}

let viewport = null;
async function size(w, h) {
  if (viewport?.[0] === w && viewport?.[1] === h) return;
  await page.setViewportSize({ width: w, height: h });
  viewport = [w, h];
}

for (const p of catalog.products) {
  if (only && !only.includes(p.slug)) continue;
  const dir = path.join(root, "products", p.slug);
  const q = `slug=${encodeURIComponent(p.slug)}`;
  await size(1200, 1500);
  if (views.includes("front")) await shot(`${q}&view=front`, path.join(dir, "studio-front.webp"));
  if (views.includes("angle")) await shot(`${q}&view=angle`, path.join(dir, "studio-angle.webp"));
  if (views.includes("open")) await shot(`${q}&view=open`, path.join(dir, "studio-open.webp"));
  if (views.includes("spin") && p.spin) {
    for (let i = 0; i < 24; i++) await shot(`${q}&view=spin&frame=${i}`, path.join(dir, "spin", `${String(i).padStart(2, "0")}.webp`), { quality: 72, width: 800 });
  }
  if (views.includes("lifestyle")) {
    await size(1600, 1200);
    await shot(`${q}&view=lifestyle`, path.join(dir, "lifestyle.webp"));
  }
  console.log(` ${p.slug}`);
}

if (views.includes("category")) {
  await size(1200, 1500);
  for (const [cat, slug] of Object.entries(catalog.categoryHero)) {
    await shot(`slug=${slug}&view=category`, path.join(root, "categories", `${cat}.webp`));
  }
  for (const [col, slug] of Object.entries(catalog.collectionHero)) {
    await mkdir(path.join(root, "collections"), { recursive: true });
    await copyFile(path.join(root, "products", slug, "lifestyle.webp"), path.join(root, "collections", `${col}.webp`));
  }
  console.log(" categories");
}

if (views.includes("hero")) {
  await size(1920, 1080);
  await shot("view=kitchen", path.join(root, "hero", "kitchen.webp"), { quality: 80 });
  await size(1080, 1350);
  await shot("view=kitchen-mobile", path.join(root, "hero", "kitchen-mobile.webp"), { quality: 78 });
  console.log(" hero");
}

await browser.close();
