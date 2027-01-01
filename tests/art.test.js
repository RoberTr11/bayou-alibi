import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadPalette, newPng } from '../tools/art/png.js';
import { resizeBox, snapToPalette } from '../tools/art/quantize.js';
import { buildAtlas } from '../tools/art/atlas.js';
import { buildWalkSheet, DIRS } from '../tools/art/walk-sheet.js';

const palette = loadPalette(path.resolve('tools/art/palette.json'));
const key = (p) => p.join(',');

function noisy(w, h) {
  const img = newPng(w, h);
  for (let i = 0; i < w * h; i++) {
    img.data[i * 4] = (i * 37) % 256; img.data[i * 4 + 1] = (i * 91) % 256; img.data[i * 4 + 2] = (i * 13) % 256; img.data[i * 4 + 3] = 255;
  }
  return img;
}

test('palette has exactly 32 unique colours', () => {
  assert.equal(palette.length, 32);
  assert.equal(new Set(palette.map(key)).size, 32);
});

test('resize hits the target size and quantize uses only palette colours', () => {
  const small = resizeBox(noisy(300, 200), 64, 64, 'contain');
  assert.equal(small.width, 64);
  assert.equal(small.height, 64);
  snapToPalette(small, palette, { dither: 'bayer' });
  const allowed = new Set(palette.map(key));
  for (let i = 0; i < small.data.length; i += 4) {
    if (small.data[i + 3] === 0) continue;
    assert.ok(allowed.has(key([small.data[i], small.data[i + 1], small.data[i + 2]])), `pixel ${i / 4} off palette`);
  }
});

test('transparent pixels stay transparent after quantize', () => {
  const img = newPng(8, 8);
  img.data.fill(0);
  snapToPalette(img, palette);
  assert.ok([...img.data].every((v, i) => (i % 4 === 3 ? v === 0 : true)));
});

test('atlas packs frames without overlap and writes Phaser JSON hash', () => {
  const frames = ['remy/walk_side_01', 'remy/walk_side_02', 'remy/idle_down_01'].map((name, i) => ({ name, png: noisy(64, 64 - i) }));
  const { json } = buildAtlas(frames, 'test.png', 256);
  const rects = Object.values(json.frames).map((f) => f.frame);
  assert.equal(rects.length, 3);
  for (let a = 0; a < rects.length; a++) {
    for (let b = a + 1; b < rects.length; b++) {
      const A = rects[a]; const B = rects[b];
      const apart = A.x + A.w <= B.x || B.x + B.w <= A.x || A.y + A.h <= B.y || B.y + B.h <= A.y;
      assert.ok(apart, 'frames overlap');
    }
  }
  assert.ok(json.frames['remy/walk_side_01']);
  assert.equal(json.meta.image, 'test.png');
});

test('CLI round trip: quantize a file, pack it, read the atlas back', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const { execFileSync } = await import('node:child_process');
  const { writePng, readPng } = await import('../tools/art/png.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'art-'));
  writePng(path.join(dir, 'in.png'), noisy(128, 128));
  fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });
  execFileSync(process.execPath, ['tools/art/quantize.js', path.join(dir, 'in.png'), path.join(dir, 'frames', 'walk_side_01.png'), '--size', '64x64', '--fit', 'stretch']);
  execFileSync(process.execPath, ['tools/art/atlas.js', path.join(dir, 'frames'), path.join(dir, 'remy'), '--prefix', 'remy']);
  const json = JSON.parse(fs.readFileSync(path.join(dir, 'remy.json'), 'utf8'));
  assert.ok(json.frames['remy/walk_side_01']);
  const sheet = readPng(path.join(dir, 'remy.png'));
  assert.equal(sheet.width, json.meta.size.w);
});

test('a walk sheet keeps the feet point still, in the palette, one row per direction', () => {
  const cell = { w: 128, h: 192 };
  const atlas = (dir) => {
    const png = newPng(cell.w * 2, cell.h);
    png.data.fill(0);
    // the same 20x100 body in both frames; the second has an arm out to the right
    const box = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) png.data.set([90, 120, 180, 255], (y * png.width + x) * 4); };
    box(54, 80, 20, 100); box(128 + 54, 80, 20, 100); box(128 + 74, 100, 30, 10);
    const frames = Object.fromEntries([0, 1].map((i) => [`x_${dir}_0${i}`, { frame: { x: i * cell.w, y: 0, ...cell } }]));
    return { png, json: { frames, meta: { cell, feet: { x: 64, y: 180 } } } };
  };
  const { sheet, count } = buildWalkSheet(Object.fromEntries(DIRS.map((d) => [d, atlas(d)])), palette);
  assert.deepEqual([count, sheet.width, sheet.height], [2, 128, 768]);
  const solid = (x, y) => sheet.data[(y * sheet.width + x) * 4 + 3] === 255;
  const left = (col, y) => { for (let x = 0; x < 64; x++) if (solid(col * 64 + x, y)) return x; return -1; };
  for (let row = 0; row < 8; row++) {
    assert.equal(left(0, row * 96 + 90), 26); // body starts at 27, outline one before it
    assert.equal(left(1, row * 96 + 90), 26); // the arm did not push the body sideways
    assert.ok(solid(32, row * 96 + 93) && !solid(32, row * 96 + 94)); // outline under the feet, then nothing
  }
  const allowed = new Set(palette.map(key));
  for (let i = 0; i < sheet.data.length; i += 4) if (sheet.data[i + 3]) assert.ok(allowed.has(key([...sheet.data.subarray(i, i + 3)])));
});
