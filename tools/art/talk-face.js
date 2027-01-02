// Turn a set of transparent face renders (one per mouth shape) into talking-face strips for the game.
// Input files are named <expression>_<frame>.png. Output is <person>_<expression>.png, one 72x72 picture per frame.
// usage: node tools/art/talk-face.js <folder> <person> <out folder> [--palette tools/art/palette.json] [--colours file]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, writePng, newPng, blit, loadPalette, loadColours } from './png.js';
import { resizeBox, snapToPalette } from './quantize.js';

export const FRAMES = ['rest', 'M', 'E', 'A', 'O', 'F', 'blink'];
const SIZE = 72;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The same warm wall, lit from the upper left, that the drawn portraits stand in front of. */
export function wall(palette) {
  const img = newPng(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const glow = Math.max(0, 1 - Math.hypot(x - 20, y - 16) / 46) * 0.35;
    img.data.set([...mix(mix([74, 48, 32], [42, 28, 20], y / SIZE), [224, 185, 126], glow).map(Math.round), 255], (y * SIZE + x) * 4);
  }
  return snapToPalette(img, palette, { dither: 'bayer' });
}

/** pictures: one transparent image per frame, all framed the same. */
export function buildTalkFace(pictures, palette, colours = []) {
  const strip = newPng(SIZE * pictures.length, SIZE);
  const back = wall(palette);
  pictures.forEach((picture, n) => {
    const face = snapToPalette(resizeBox(picture, SIZE, SIZE), palette, { colours });
    for (let i = 0; i < face.data.length; i += 4) if (!face.data[i + 3]) face.data.set(back.data.subarray(i, i + 4), i);
    blit(face, strip, n * SIZE, 0);
  });
  return strip;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const palette = loadPalette(path.resolve(take('--palette', 'tools/art/palette.json')));
  const own = take('--colours', null);
  const colours = own ? loadColours(own, palette) : [];
  if (args.length !== 3) {
    console.error('usage: node tools/art/talk-face.js <folder> <person> <out folder> [--palette file] [--colours file]');
    process.exit(2);
  }
  const [from, person, to] = args;
  const names = fs.readdirSync(from).filter((f) => f.endsWith('_rest.png')).map((f) => f.slice(0, -'_rest.png'.length));
  fs.mkdirSync(to, { recursive: true });
  for (const name of names) writePng(path.join(to, `${person}_${name}.png`), buildTalkFace(FRAMES.map((f) => readPng(path.join(from, `${name}_${f}.png`))), palette, colours));
  console.log(`wrote ${names.length} faces of ${FRAMES.length} pictures to ${to}: ${names.join(', ')}`);
}
