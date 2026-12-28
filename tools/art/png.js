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
