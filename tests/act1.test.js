import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame } from './helpers/local.js';
import { playAct1, STAGES, guide } from './helpers/act1.js';
import { EV, TOWNIE_IDS, VERBS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';

for (const n of [1, 2, 3, 4]) {
  test(`Act 1 can be finished by ${n} player${n > 1 ? 's' : ''}`, () => {
    const g = localGame(TOWNIE_IDS.slice(0, n));
    playAct1(g);
    assert.equal(g.party.flags.act1_cane_sarge, true);
    assert.ok(g.party.act >= 2);
  });
}

// Clicks everything at random, in every order, then hands over to the walkthrough.
// If any mess a player can make locks the game, this finds it.
function mulberry(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function monkey(g, rand, steps) {
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const people = () => Object.values(g.party.players);
  for (let i = 0; i < steps; i++) {
    const p = pick(people());
    if (rand() < 0.02 && people().filter((x) => x.connected).length > 1 && p.connected) g.engine.disconnect(g.party, p.token);
    else if (!p.connected) { if (rand() < 0.3) g.engine.connect(g.party, p.token); continue; }
    if (!p.connected) continue;
    const v = g.engine.view(g.party, p.token);
    if (!v.targets) continue;
    const go = (e, x) => g.send(p.token, e, x);
    const clue = v.notes.length ? pick(v.notes).id : 'dry_wallet';
    const card = v.board.pins.length ? pick([...v.board.pins, ...v.board.deductions]).id : 'x';
    const card2 = v.board.pins.length ? pick([...v.board.pins, ...v.board.deductions]).id : 'y';
    const moves = [
      () => v.targets.length && go(EV.ACT, { targetId: pick(v.targets).id, verb: pick(VERBS) }),
      () => v.targets.length && v.pockets.items.length && go(EV.ACT, { targetId: pick(v.targets).id, verb: 'use', itemId: pick(v.pockets.items) }),
      () => go(EV.EXIT_USE, { exitId: pick(v.exits).id }),
      () => go(EV.TRAVEL, { locationId: pick(v.visited) }),
      () => go(EV.MOVE_TO, { x: rand() * 1300, y: rand() * 360 }),
      () => go(EV.TOWNIE_TAKE, { townieId: pick(TOWNIE_IDS) }),
      () => go(EV.TOWNIE_FOLLOW, { townieId: pick(TOWNIE_IDS), follow: rand() < 0.5 }),
      () => v.pockets.items.length && go(EV.ITEM_GIVE, { townieId: pick(TOWNIE_IDS), itemId: pick(v.pockets.items) }),
      () => v.pockets.items.length > 1 && go(EV.ITEM_COMBINE, { a: pick(v.pockets.items), b: pick(v.pockets.items) }),
      () => go(EV.CLUE_PIN, { clueId: clue, via: pick(['hand', 'cb']) }),
      () => go(EV.BOARD_LINK, { a: card, b: card2 }),
      () => go(pick([EV.BOARD_SECOND, EV.BOARD_DROP])),
      () => go(EV.SCRIPT_SKIP),
      () => v.vote && go(EV.VOTE_CAST, { option: 'tad' }),
      () => go(EV.VOTE_CLOSE),
      () => go(EV.TALK_LEAVE),
      () => go(EV.TALK_FLOOR),
      () => go(EV.TALK_PRESS),
      () => go(EV.TALK_PAGE, { dir: 1 }),
      () => go(EV.TALK_PRESENT, { id: pick([clue, card, ...v.pockets.items]) }),
    ];
    if (v.talk?.choices.length && rand() < 0.5) go(EV.TALK_CHOOSE, { index: pick(v.talk.choices).i });
    else pick(moves)();
    if (rand() < 0.7) g.advance(rand() * 5000);
    assert.ok(p.townieId === null || g.party.townies[p.townieId], 'player keeps a townie');
  }
  for (const p of people()) if (!p.connected) g.engine.connect(g.party, p.token);
  g.advance(60000);
}

test('no amount of random clicking can lock Act 1, from any point in it', () => {
  const deep = new Set();
  for (let seed = 1; seed <= 80; seed++) {
    const g = localGame(TOWNIE_IDS.slice(0, 1 + (seed % 4)));
    const until = STAGES[seed % STAGES.length];
    try {
      playAct1(g, { until });
      monkey(g, mulberry(seed), 400);
      Object.keys(g.party.flags).forEach((f) => deep.add(f));
      if (!g.party.flags.episode_over) playAct1(g);
    } catch (e) { e.message = `seed ${seed} after ${until}: ${e.message}`; throw e; }
  }
  assert.ok(deep.has('shard_1') && deep.has('crypt_open'), 'the monkey must reach the late act');
});

test('a save taken mid-act restores to a finishable game', () => {
  const g = localGame(['remy', 'delphine']);
  playAct1(g, { until: 'gideon_met' });
  monkey(g, mulberry(99), 200);
  const back = hydrate(g.engine.content, serialize(g.party));
  assert.equal(Object.values(back.players).every((p) => !p.connected), true);
  Object.assign(g.party, back);
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  playAct1(g);
});

test('four different Act 1 headlines produce four different Sarge lines in Act 2', () => {
  const lines = new Set();
  for (const vote of ['sarge', 'tad', 'tolliver', 'stranger']) {
    const g = localGame(['remy']);
    playAct1(g, { vote });
    const w = guide(g);
    w.go('remy', 'old_landing');
    w.act('remy', 'sarge', 'talk');
    const view = g.view('remy');
    assert.ok(view.talk, 'talk should be active');
    lines.add(view.talk.text);
  }
  assert.equal(lines.size, 4, 'four different headlines must produce four different Sarge lines');
});


