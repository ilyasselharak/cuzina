// Visual review helper: node scripts/shot.mjs <url> <out.png> [width] [height] [fullPage] [scrollY]
import { chromium } from "@playwright/test";
const [url, out, w = "1440", h = "900", full = "0", scroll = "0"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "networkidle", timeout: 90_000 });
if (+scroll) {
  await page.evaluate((y) => window.scrollTo(0, y), +scroll);
}
if (full === "1") {
  // Trigger lazy content by scrolling through the page.
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}
await page.waitForTimeout(2500);
await page.screenshot({ path: out, fullPage: full === "1" });
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].slice(0, 15).join("\n"));
await browser.close();
