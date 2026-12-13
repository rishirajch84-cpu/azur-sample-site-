import * as THREE from "three";

const cache = new Map<number, THREE.CanvasTexture>();

/** Soft-edge alpha map so photos dissolve into the obsidian background. */
export function getFeatherMap(edge: number): THREE.CanvasTexture {
  const hit = cache.get(edge);
  if (hit) return hit;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const e = Math.min(u, 1 - u, v, 1 - v);
      const t = Math.min(1, Math.max(0, e / edge));
      const a = t * t * (3 - 2 * t); // smoothstep
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(a * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  cache.set(edge, tex);
  return tex;
}
