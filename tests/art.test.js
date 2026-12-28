import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadPalette, newPng } from '../tools/art/png.js';
import { resizeBox, snapToPalette } from '../tools/art/quantize.js';
import { buildAtlas } from '../tools/art/atlas.js';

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
