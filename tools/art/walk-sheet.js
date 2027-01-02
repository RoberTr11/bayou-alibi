// Turn a sprite-pipeline walk export (one atlas per direction) into one game sheet.
// Rows are directions, columns are frames. Every frame is shrunk to 64x96 and snapped to the shared palette.
// Frames are placed by the feet point in the export, never re-centred, so the body does not wobble.
// usage: node tools/art/walk-sheet.js <export dir> <out.png> [--size 64x96] [--feet 93] [--alpha 128] [--palette tools/art/palette.json] [--colours file]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, writePng, newPng, blit, loadPalette, loadColours } from './png.js';
import { resizeBox, snapToPalette } from './quantize.js';

export const DIRS = ['right', 'down_right', 'down', 'down_left', 'left', 'up_left', 'up', 'up_right'];

/** Copy a rectangle out of src. Anything past the edge is transparent. */
function crop(src, x0, y0, w, h) {
  const out = newPng(w, h);
  out.data.fill(0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = x0 + x;
    const sy = y0 + y;
    if (sx < 0 || sy < 0 || sx >= src.width || sy >= src.height) continue;
    const i = (sy * src.width + sx) * 4;
    out.data.set(src.data.subarray(i, i + 4), (y * w + x) * 4);
  }
  return out;
}

/** One-pixel dark outline, the same as the drawn people have, so the figure reads against busy backdrops. */
function outline(img, [r, g, b]) {
  const { width: w, height: h } = img;
  const solid = Uint8Array.from({ length: w * h }, (_, i) => (img.data[i * 4 + 3] ? 1 : 0));
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && solid[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) img.data.set([r, g, b, 255], (y * w + x) * 4);
  }
  return img;
}

/** atlases: { right: { png, json }, ... }. feetY: the row in the small frame where the feet stand. */
export function buildWalkSheet(atlases, palette, { w = 64, h = 96, feetY = 93, alpha = 128, colours = [] } = {}) {
  const count = Object.keys(atlases[DIRS[0]].json.frames).length;
  const sheet = newPng(w * count, h * DIRS.length);
  sheet.data.fill(0);
  DIRS.forEach((dir, row) => {
    const { png, json } = atlases[dir];
    const { cell, feet } = json.meta;
    const names = Object.keys(json.frames).sort();
    if (names.length !== count) throw new Error(`${dir} has ${names.length} frames, ${DIRS[0]} has ${count}`);
    const k = cell.h / h;
    names.forEach((name, col) => {
      const f = json.frames[name].frame;
      const big = crop(png, f.x, f.y, f.w, f.h);
      const placed = crop(big, Math.round(feet.x - (w / 2) * k), Math.round(feet.y - feetY * k), Math.round(w * k), Math.round(h * k));
      blit(outline(snapToPalette(resizeBox(placed, w, h), palette, { alpha, colours }), palette[0]), sheet, col * w, row * h);
    });
  });
  return { sheet, count };
}

function loadExport(dir) {
  const files = fs.readdirSync(dir);
  return Object.fromEntries(DIRS.map((d) => {
    const file = files.find((f) => f.endsWith(`_walk_${d}_atlas.json`));
    if (!file) throw new Error(`no *_walk_${d}_atlas.json in ${dir}`);
    const json = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    return [d, { json, png: readPng(path.join(dir, file.replace(/\.json$/, '.png'))) }];
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const size = take('--size', '64x96');
  const feetY = Number(take('--feet', 93));
  const alpha = Number(take('--alpha', 128));
  const palette = loadPalette(path.resolve(take('--palette', 'tools/art/palette.json')));
  const own = take('--colours', null);
  if (args.length !== 2 || !/^\d+x\d+$/.test(size)) {
    console.error('usage: node tools/art/walk-sheet.js <export dir> <out.png> [--size 64x96] [--feet 93] [--alpha 128] [--palette file] [--colours file]');
    process.exit(2);
  }
  const [w, h] = size.split('x').map(Number);
  const { sheet, count } = buildWalkSheet(loadExport(args[0]), palette, { w, h, feetY, alpha, colours: own ? loadColours(own, palette) : [] });
  writePng(args[1], sheet);
  console.log(`wrote ${args[1]} (${sheet.width}x${sheet.height}: ${DIRS.length} directions of ${count} frames)`);
}
