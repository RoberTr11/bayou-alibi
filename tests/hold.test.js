import test from 'node:test';
import assert from 'node:assert/strict';
import { createHold } from '../public/js/world/hold.js';
import { LIMITS } from '../shared/protocol.js';

const setup = () => { const went = []; return { went, hold: createHold((x, y) => went.push([x, y])) }; };

test('a quick press is a click, not a hold', () => {
  const { went, hold } = setup();
  hold.press(1000);
  hold.aim(1100, 50, 300);
  assert.equal(hold.release(1150, 50, 300), false);
  hold.aim(2000, 90, 300);
  assert.deepEqual(went, []);
});

test('holding walks to the pointer, follows it, and finishes where it was let go', () => {
  const { went, hold } = setup();
  hold.press(0);
  hold.aim(200, 50, 300);
  hold.aim(500, 52, 300); // barely moved
  hold.aim(600, 120, 300);
  hold.aim(650, 160, 300); // too soon
  assert.equal(hold.release(700, 200, 310), true);
  hold.aim(2000, 400, 300);
  assert.deepEqual(went, [[50, 300], [120, 300], [200, 310]]);
});

test('a moving pointer never goes over the move limit', () => {
  const { went, hold } = setup();
  hold.press(0);
  for (let t = 0; t < 10000; t += 16) hold.aim(t, t, 300);
  assert.ok(went.length > 30 && went.length < LIMITS.RATE_PER_SEC.move * 10);
});

test('an interrupted hold stays stopped until the next press', () => {
  const { went, hold } = setup();
  hold.press(0);
  hold.aim(200, 50, 300);
  hold.stop();
  hold.aim(900, 300, 300);
  assert.equal(hold.release(950, 300, 300), false);
  assert.equal(went.length, 1);
});
