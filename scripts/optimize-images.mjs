// Usage (from the project root):  node scripts/optimize-images.mjs
// Makes a .webp next to every .png in public/media/images (originals are kept, never modified).
// Then set IMAGE_EXT = "webp" in src/components/immersive/config.ts.
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("sharp is not installed. Run:  npm i -D sharp   (then re-run this script)");
  process.exit(1);
}

const dir = path.join(process.cwd(), "public", "media", "images");
const files = (await readdir(dir)).filter((f) => f.toLowerCase().endsWith(".png"));
if (!files.length) console.log("No PNG files found in", dir);

for (const f of files) {
  const src = path.join(dir, f);
  const out = src.replace(/\.png$/i, ".webp");
  await sharp(src).resize({ width: 2560, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(out);
  const a = (await stat(src)).size;
  const b = (await stat(out)).size;
  console.log(`${f}: ${(a / 1024).toFixed(0)} KB -> ${(b / 1024).toFixed(0)} KB (${Math.round((1 - b / a) * 100)}% smaller)`);
}
