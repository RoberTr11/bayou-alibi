// Pack a folder of PNG frames into one Phaser atlas (JSON Hash format).
// Frame name = path relative to the folder, without .png (e.g. remy/walk_side_03).
// usage: node tools/art/atlas.js frames_dir out_basename [--max 1024] [--prefix remy]
// --prefix adds "remy/" in front of every frame name (so a folder of walk_side_01.png becomes remy/walk_side_01).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, writePng, newPng, blit } from './png.js';

const PAD = 1;

export function listFrames(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.toLowerCase().endsWith('.png')) {
        out.push({ name: path.relative(dir, p).split(path.sep).join('/').replace(/\.png$/i, ''), png: readPng(p) });
      }
    }
  };
  walk(dir);
  return out;
}

/** Shelf packer: tallest first, left to right, new shelf when the row is full. */
export function pack(frames, maxSize) {
  const sorted = [...frames].sort((a, b) => b.png.height - a.png.height || a.name.localeCompare(b.name));
  const placed = [];
  let x = 0; let y = 0; let shelfH = 0; let usedW = 0;
  for (const f of sorted) {
    const w = f.png.width + PAD;
    const h = f.png.height + PAD;
    if (w > maxSize) throw new Error(`frame ${f.name} is wider than the atlas (${maxSize})`);
    if (x + w > maxSize) { x = 0; y += shelfH; shelfH = 0; }
    placed.push({ ...f, x, y });
    x += w; shelfH = Math.max(shelfH, h); usedW = Math.max(usedW, x);
  }
  const height = y + shelfH;
  if (height > maxSize) throw new Error(`atlas needs ${height}px height, over the max ${maxSize}; split into two atlases`);
  return { placed, width: usedW, height };
}

export function buildAtlas(frames, imageName, maxSize = 1024) {
  const { placed, width, height } = pack(frames, maxSize);
  const sheet = newPng(width, height);
  const json = { frames: {}, meta: { app: 'bayou-alibi atlas.js', image: imageName, format: 'RGBA8888', size: { w: width, h: height }, scale: '1' } };
  for (const f of placed) {
    blit(f.png, sheet, f.x, f.y);
    const { width: w, height: h } = f.png;
    json.frames[f.name] = { frame: { x: f.x, y: f.y, w, h }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w, h }, sourceSize: { w, h } };
  }
  return { sheet, json };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const max = Number(take('--max', 1024));
  const prefix = take('--prefix', '');
  if (args.length !== 2) {
    console.error('usage: node tools/art/atlas.js frames_dir out_basename [--max 1024] [--prefix name]');
    process.exit(2);
  }
  const frames = listFrames(args[0]);
  if (prefix) for (const f of frames) f.name = `${prefix}/${f.name}`;
  if (frames.length === 0) { console.error('no PNG frames found'); process.exit(1); }
  const { sheet, json } = buildAtlas(frames, `${path.basename(args[1])}.png`, max);
  writePng(`${args[1]}.png`, sheet);
  fs.writeFileSync(`${args[1]}.json`, `${JSON.stringify(json, null, 1)}\n`);
  console.log(`packed ${frames.length} frames into ${args[1]}.png (${json.meta.size.w}x${json.meta.size.h})`);
}
