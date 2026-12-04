// Splits a tall screenshot into half-scale tiles for review: node scripts/tiles.mjs in.png outPrefix [tileHeight]
import sharp from "sharp";
const [input, prefix, th = "1800"] = process.argv.slice(2);
const meta = await sharp(input).metadata();
const n = Math.ceil(meta.height / +th);
for (let i = 0; i < n; i++) {
  const top = i * +th;
  const height = Math.min(+th, meta.height - top);
  await sharp(input).extract({ left: 0, top, width: meta.width, height }).resize({ width: Math.round(meta.width / 2) }).png().toFile(`${prefix}-${i}.png`);
}
console.log(n, "tiles");
