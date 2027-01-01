import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cells, heading, pose } from '../public/js/world/gait.js';
import { readPng } from '../tools/art/png.js';

const walk = { dirs: ['right', 'down', 'left', 'up'], frames: 24, stand: ['right_19', 'down_0', 'down_3', 'up_18'], loopMs: 600 };

test('heading gives all eight directions, and standing still keeps the last one', () => {
  const want = { right: [9, 0], down_right: [5, 5], down: [0, 9], down_left: [-5, 5], left: [-9, 0], up_left: [-5, -5], up: [0, -9], up_right: [5, -5] };
  for (const [dir, [dx, dy]] of Object.entries(want)) assert.equal(heading(dx, dy), dir);
  assert.equal(heading(-100, 10), 'left');
  assert.equal(heading(-100, -10), 'left');
  assert.equal(heading(0, 0, 'up_left'), 'up_left');
});

test('a three-frame sheet walks the way it always did', () => {
  assert.deepEqual(cells(null).map((c) => c.name), ['f0', 'f1', 'f2']);
  assert.deepEqual([0, 150, 300, 450, 600].map((t) => pose(null, 'right', t).frame), ['f1', 'f0', 'f2', 'f0', 'f1']);
  assert.deepEqual(pose(null, 'left', null), { frame: 'f0', flip: true, half: null });
});

test('a full walk shows every frame once a loop, two footsteps, and its own standing frame', () => {
  const seen = Array.from({ length: 600 }, (_, t) => pose(walk, 'down', t));
  assert.equal(new Set(seen.map((p) => p.frame)).size, 24);
  assert.deepEqual([seen[0].frame, seen[599].frame, pose(walk, 'down', 600).frame], ['down_0', 'down_23', 'down_0']);
  assert.deepEqual([...new Set(seen.map((p) => p.half))], [0, 1]);
  assert.equal(pose(walk, 'left', null).frame, 'down_3');
  assert.equal(pose(walk, 'left', null).flip, false);
});

test('every walking sheet in the art list is the size its frames need, with no empty frame', () => {
  const rows = JSON.parse(fs.readFileSync('data/assets.json', 'utf8')).assets.filter((a) => a.walk);
  assert.ok(rows.length > 0);
  for (const a of rows) {
    const png = readPng(`public/assets/${a.file}`);
    assert.deepEqual([png.width, png.height], a.size, a.id);
    assert.deepEqual(a.size, [a.walk.frames * 64, a.walk.dirs.length * 96], a.id);
    assert.equal(a.walk.stand.length, a.walk.dirs.length, a.id);
    const names = new Set(cells(a.walk).map((c) => c.name));
    assert.ok(a.walk.stand.every((n) => names.has(n)), a.id);
    for (const d of ['left', 'right', 'up', 'down']) assert.ok(a.walk.dirs.includes(d), `${a.id} has no ${d}`);
    for (const c of cells(a.walk)) {
      let solid = 0;
      for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) if (png.data[((c.row * 96 + y) * png.width + c.col * 64 + x) * 4 + 3]) solid++;
      assert.ok(solid > 500, `${a.id} ${c.name} is empty`);
    }
  }
});
