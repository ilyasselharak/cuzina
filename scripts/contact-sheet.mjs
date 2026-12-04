// Builds a PNG contact sheet of rendered images for visual review: node scripts/contact-sheet.mjs out.png img1 img2 ...
import sharp from "sharp";
const [out, ...files] = process.argv.slice(2);
const W = 300, H = 375, cols = Math.min(4, files.length);
const rows = Math.ceil(files.length / cols);
const tiles = await Promise.all(files.map((f) => sharp(f).resize(W, H, { fit: "contain", background: "#888" }).png().toBuffer()));
await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: "#777" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * W, top: Math.floor(i / cols) * H })))
  .png()
  .toFile(out);
