// Scroll-and-capture review: node scripts/scan.mjs <url> <outPrefix> [width] [height] [maxShots] [startY]
import { chromium } from "@playwright/test";
import sharp from "sharp";
const [url, prefix, w = "1440", h = "900", max = "14", start = "0"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().split("\n")[0]));
await page.goto(url, { waitUntil: "networkidle", timeout: 90_000 });
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let i = 0;
for (let y = +start; y < total && i < +max; y += +h, i++) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(900);
  const buf = await page.screenshot();
  await sharp(buf).resize({ width: Math.round(+w / (+w > 800 ? 2 : 1)) }).png().toFile(`${prefix}-${String(i).padStart(2, "0")}.png`);
}
console.log(`height=${total} shots=${i}`);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].slice(0, 12).join("\n"));
await browser.close();
