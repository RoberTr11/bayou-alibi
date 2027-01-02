import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mouthAt, spoken } from '../public/js/art/mouth.js';
import { readPng, loadPalette, loadColours, newPng } from '../tools/art/png.js';
import { snapToPalette } from '../tools/art/quantize.js';
import { buildTalkFace, FRAMES } from '../tools/art/talk-face.js';

const rows = JSON.parse(fs.readFileSync('data/assets.json', 'utf8')).assets;
const talks = fs.readdirSync('data/talks').map((f) => JSON.parse(fs.readFileSync(`data/talks/${f}`, 'utf8')));
const line = (id, node) => talks.find((t) => t.id === id || t.nodes?.[node]?.speaker === 'maisie').nodes[node].text;
const heard = (text, name, plain) => { const s = spoken(text, name, plain); return [...text].map((c, i) => (s[i] ? c : '|')).join('').split(/\|+/).filter(Boolean); };
const MAISIE = 'Maisie Dupree';

test('only her own quoted words move her mouth', () => {
  assert.deepEqual(heard(line('inscription', 'never'), MAISIE), ['"That\'s spelled fine,"', '"It isn\'t true. But it\'s spelled fine."']);
  assert.deepEqual(heard('She looks at the lamp.', MAISIE), []);
  assert.deepEqual(heard('"Check," says B.J. Tolliver.', 'B.J. Tolliver'), ['"Check,"']);
  assert.deepEqual(heard('Mind the step.', 'Gideon', true), ['Mind the step.']);
});

test('words she repeats or hears from somebody else do not', () => {
  assert.deepEqual(heard('"Check," says B.J. Tolliver. "Check." He waves.', MAISIE), []);
  assert.deepEqual(heard('"I said yes," says Maisie. Nobody boos. "What?" says Wendell. "Why?"', MAISIE), ['"I said yes,"']);
  assert.deepEqual(heard('"Yes," says Maisie. "Leave what out?" says a lady with a fan.', MAISIE), ['"Yes,"']);
});

test('the mouth follows the letters, rests in between and always ends shut', () => {
  const text = '"Apple ooooooooo mmmmmmmmm." She waits for a good long while.';
  const said = spoken(text, MAISIE);
  const seen = []; for (let n = 2; n < text.length + 2; n += 2) { const m = mouthAt(text, said, Math.min(n, text.length)); if (m) seen.push(m); }
  assert.ok(['O', 'M'].every((m) => seen.includes(m)), seen.join());
  assert.equal(seen.at(-1), 'rest');
  assert.equal(mouthAt(text, said, 3), null);
  for (const m of seen) assert.ok(FRAMES.includes(m));
});

test('a talking face is one 72x72 picture per mouth shape, full to the edges, and the mouths differ', () => {
  const list = rows.filter((a) => a.talk);
  assert.ok(list.length > 0);
  for (const a of list) {
    const png = readPng(`public/assets/${a.file}`);
    assert.deepEqual(a.talk.frames, FRAMES, a.id);
    assert.deepEqual([png.width, png.height], [72 * FRAMES.length, 72], a.id);
    assert.deepEqual(a.size, [png.width, png.height], a.id);
    const cell = (n) => Array.from({ length: 72 }, (_, y) => [...png.data.subarray((y * png.width + n * 72) * 4, (y * png.width + n * 72 + 72) * 4)].join()).join();
    for (let i = 3; i < png.data.length; i += 4) assert.equal(png.data[i], 255, `${a.id} has a hole`);
    assert.ok(new Set(['A', 'O', 'M'].map((f) => cell(FRAMES.indexOf(f)))).size === 3, `${a.id} mouths look the same`);
  }
});

test('the talking-face tool puts a wall behind see-through pictures', () => {
  const clear = newPng(288, 288); clear.data.fill(0);
  const strip = buildTalkFace([clear, clear], loadPalette('tools/art/palette.json'));
  assert.deepEqual([strip.width, strip.height], [144, 72]);
  assert.ok(strip.data.every((v, i) => i % 4 !== 3 || v === 255));
});

test('somebody\'s own colours become palette colours, one or two woven together', () => {
  const palette = loadPalette('tools/art/palette.json');
  const colours = loadColours('tools/art/colours/maisie.json', palette);
  const paint = (rgb) => { const img = newPng(2, 1); img.data.set([...rgb, 255, ...rgb, 255]); return [...snapToPalette(img, palette, { colours }).data]; };
  assert.deepEqual(paint([0xa3, 0x50, 0x19]), [0xc4, 0x47, 0x2e, 255, 0x96, 0x69, 0x3e, 255]);
  assert.deepEqual(paint([0x7a, 0x36, 0x18]), [0x5c, 0x3a, 0x2c, 255, 0x5c, 0x3a, 0x2c, 255]);
});

test('every mood on a line has a face in the art list', () => {
  const ids = new Set(rows.map((a) => a.id));
  const people = new Set(rows.filter((a) => a.kind === 'face').map((a) => a.id.replace(/^face\/(.*)_(calm)$/, '$1')));
  const look = (o) => {
    if (!o || typeof o !== 'object') return;
    if (o.speaker && people.has(o.speaker)) for (const m of [o.mood, ...(o.statements ?? []).map((s) => s.mood)]) if (m) assert.ok(ids.has(`face/${o.speaker}_${m}`), `${o.speaker} has no ${m} face`);
    Object.values(o).forEach(look);
  };
  talks.forEach(look);
});
