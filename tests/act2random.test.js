// E2.11 Act 2 after any amount of wrecking, from any click.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playAct2 } from './helpers/act2.js';
import { abandon, monkey, mulberry, wednesday } from './helpers/monkey.js';
import { OFFER_CHOICES, TOWNIE_IDS } from '../shared/protocol.js';

test('no amount of random clicking can lock Act 2, or lose anything in it, from any click', () => {
  const RUNS = 72;
  const length = [1, 2, 3, 4].map((n) => abandon(wednesday(n), Infinity));
  const midway = new Set(); // scenes the monkey was dropped into
  const alone = new Set(); // what the monkey then did by itself
  // It only signs the agenda by itself if it is dropped close to the pencil. The first RUNS always happen, spread over the
  // whole act. If a scene is still missing, more follow, dropped into the gaps between them.
  const SCENES = ['ladder', 'cards', 'davit', 'safe', 'wendell', 'police_jury'];
  const FLAGS = ['village_rude', 'odalie_back', 'jury_signed', 'jury_lost'];
  const missing = () => !SCENES.every((s) => midway.has(s)) || !FLAGS.every((f) => alone.has(f));
  for (let seed = 1; seed <= RUNS || (missing() && seed <= RUNS * 6); seed++) {
    const rand = mulberry(seed);
    const offers = Object.fromEntries(TOWNIE_IDS.map((t) => [t, OFFER_CHOICES[Math.floor(rand() * 4)]]));
    const g = wednesday(1 + (seed % 4));
    const lap = Math.floor((seed - 1) / RUNS);
    const clicks = Math.floor((length[seed % 4] * (seed - lap * RUNS - lap / 6)) / RUNS);
    try {
      abandon(g, clicks, { offers });
      const before = new Set(Object.keys(g.party.flags));
      Object.values(g.party.talks).forEach((t) => midway.add(t.id));
      Object.values(g.party.townies).forEach((t) => t.hold && midway.add(t.hold));
      monkey(g, rand, 400);
      Object.keys(g.party.flags).filter((f) => !before.has(f)).forEach((f) => alone.add(f));
      playAct2(g, { offers });
    } catch (e) { e.message = `seed ${seed} after ${clicks} clicks: ${e.message}`; throw e; }
  }
  for (const scene of SCENES) assert.ok(midway.has(scene), `the monkey must be let loose in the middle of ${scene}`);
  for (const f of FLAGS) assert.ok(alone.has(f), `the monkey must reach ${f} by itself`);
});
