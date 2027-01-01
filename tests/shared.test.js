import test from 'node:test';
import assert from 'node:assert/strict';
import { EV, ALL_EVENTS } from '../shared/protocol.js';
import { validatePayload } from '../shared/validate.js';
import { evaluate } from '../shared/conditions.js';
import { buildGrid, findPath, isWalkable } from '../shared/pathfinding.js';
import { DEPTH, pathLength, pointInPolygon, positionAlongPath } from '../shared/geometry.js';

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

test('pointInPolygon', () => {
  assert.equal(pointInPolygon(5, 5, box(0, 0, 10, 10)), true);
  assert.equal(pointInPolygon(15, 5, box(0, 0, 10, 10)), false);
});

test('findPath detours around a blocker and stays on walkable ground', () => {
  const grid = buildGrid({ size: { w: 200, h: 100 }, walk: { cell: 8, polys: [box(0, 0, 200, 100)], blockers: [box(90, 0, 20, 70)] } });
  const path = findPath(grid, [20, 20], [180, 20]);
  assert.ok(path.length > 2);
  assert.ok(path.slice(0, -1).every(([x, y]) => isWalkable(grid, x, y)));
});

test('findPath returns null when the goal is on a separate island', () => {
  const grid = buildGrid({ size: { w: 600, h: 100 }, walk: { cell: 8, polys: [box(0, 0, 100, 100), box(500, 0, 100, 100)], blockers: [] } });
  assert.equal(findPath(grid, [20, 20], [580, 20]), null);
});

test('positionAlongPath', () => {
  const p = positionAlongPath([[0, 0], [100, 0]], 50, 1000);
  assert.equal(p.x, 50);
  assert.equal(positionAlongPath([[0, 0], [100, 0]], 50, 9000).done, true);
});

test('conditions', () => {
  const ctx = { flags: { a: true }, notes: ['n'], pinned: ['p'], deductions: ['d'], inventory: ['i'], townieId: 'remy', holds: ['h'], here: ['remy'] };
  assert.equal(evaluate({ all: [{ flag: 'a' }, { clue: 'n' }, { clue: 'p' }, { deduced: 'd' }, { hasItem: 'i' }, { held: 'h' }] }, ctx), true);
  assert.equal(evaluate({ pinned: 'n' }, ctx), false);
  assert.equal(evaluate({ not: { townie: 'remy' } }, ctx), false);
  assert.throws(() => evaluate({ nonsense: 1 }, ctx));
});

test('payload validation', () => {
  assert.equal(validatePayload(EV.MOVE_TO, { x: NaN, y: 1 }).ok, false);
  assert.equal(validatePayload(EV.PARTY_JOIN, { partyCode: 'abcd', name: ' Bo ' }).value.partyCode, 'ABCD');
  assert.equal(validatePayload(EV.PARTY_JOIN, { partyCode: 'ab1', name: 'Bo' }).ok, false);
  assert.equal(validatePayload(EV.CHAT_SAY, { text: '\u0007 ' }).ok, false);
  assert.equal(validatePayload(EV.ACT, 'boo').ok, false);
});

test('event names are unique', () => assert.equal(ALL_EVENTS.size, Object.keys(EV).length));

test('walking up or down the picture is slower than across it, and server and browser agree on arrival', () => {
  const across = positionAlongPath([[0, 0], [100, 0]], 50, 1000);
  const into = positionAlongPath([[0, 0], [0, 100]], 50, 1000);
  assert.equal(across.x, 50);
  assert.equal(into.y, 50 / DEPTH);
  const path = [[0, 0], [60, 30], [60, 90], [10, 90]];
  const ms = (pathLength(path) / 170) * 1000;
  assert.equal(positionAlongPath(path, 170, ms - 1).done, false);
  assert.equal(positionAlongPath(path, 170, ms + 1).done, true);
});
