// Shared PNG + palette helpers for the art tools. Pure Node, no native dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

export function readPng(file) {
  return PNG.sync.read(fs.readFileSync(file));
}

export function writePng(file, png) {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, PNG.sync.write(png));
}

export function newPng(width, height) {
  return new PNG({ width, height });
}

/** Copy src into dst at (dx, dy). Works for images from readPng (plain objects) and newPng alike. */
export function blit(src, dst, dx, dy) {
  for (let y = 0; y < src.height; y++) {
    const from = y * src.width * 4;
    src.data.copy(dst.data, ((dy + y) * dst.width + dx) * 4, from, from + src.width * 4);
  }
}

export function loadPalette(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return raw.colors.map((hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
}

/**
 * A person's own colours, for the ones the palette has nothing close to. The file says which palette colour
 * stands in for each, or which two to weave together: { "#a35019": ["#c4472e", "#96693e"] }.
 */
export function loadColours(file, palette) {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).map(([from, to]) => {
    const use = [to].flat().map(rgb);
    for (const c of use) if (!palette.some((p) => p.join() === c.join())) throw new Error(`${file}: ${from} uses a colour that is not in the palette`);
    return { from: rgb(from), use };
  });
}

/** Cheap perceptual distance ("redmean"); good enough for a 32-colour palette. */
export function distance(a, b) {
  const rm = (a[0] + b[0]) / 2;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
}

export function nearestIndex(rgb, palette) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const d = distance(rgb, palette[i]);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
