// E2.6 Listen and compare: the boat's rhythm, and the string that ties it to Tolliver's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { playAct2 } from './helpers/act2.js';
import { EV, TOWNIE_IDS, VERBS } from '../shared/protocol.js';

const { limp, pier, boat } = content.game.taps;
const gaps = (taps) => taps.slice(1).map((ms, i) => ms - taps[i]);

test('the boat goes tap-tap, pause, tap, and never varies', () => {
  assert.equal(boat.length % 3, 0);
  const [short, long, rest] = gaps(boat);
  assert.ok(long > short * 2, 'the pause can be seen');
  gaps(boat).forEach((gap, i) => assert.equal(gap, [short, long, rest][i % 3], `gap ${i}`));
});

test('side by side: the pier starts out in the limp\'s own time, the boat never does', () => {
  assert.deepEqual(pier.slice(0, 6), limp.slice(0, 6));
  assert.ok(gaps(limp)[0] > gaps(limp)[1] && gaps(boat)[0] < gaps(boat)[1], 'long-short against short-long');
});

test('the two tapes tie together, and the note leaves the leap to the players', () => {
  const g = localGame(['maisie', 'trey']);
  g.as('maisie', EV.PARTY_START); g.skipFilms();
  g.party.townies.maisie.notes.push('limp_tape', 'boat_tape'); // the heist (E2.9) hands out boat_tape
  const w = guide(g);
  w.pin('limp_tape'); w.pin('boat_tape');
  assert.deepEqual(g.view('trey').board.pins.map((p) => p.taps), [limp, boat], 'everyone at the board gets both rhythms');
  w.link('boat_tape', 'limp_tape');
  assert.ok(g.party.board.deductions.includes('wrong_walk'));
  const c = content.clues.boat_tape;
  assert.ok(c.title.length < 28);
  assert.equal(/tolliver|pruitt|limp|fake|somebody else|alibi/i.test(c.text), false);
});

test('if Maisie was somewhere else on Tuesday, the reviewing stand still has his walk, for her alone', () => {
  const g = localGame(['trey', 'maisie']);
  playAct1(g, { until: 'gideon_met' });
  const w = guide(g);
  const stand = (t) => g.view(t).targets.find((x) => x.id === 'reviewing_stand');
  const taped = (t) => g.party.townies[t].notes.includes('limp_tape');
  w.go('trey', 'town_square'); assert.ok(!stand('trey'), 'not while he is standing in front of it');
  w.act('trey', 'tolliver', 'talk'); w.talkOut('trey');
  playAct1(g);
  assert.ok(!TOWNIE_IDS.some(taped), 'she missed it');
  for (const t of ['remy', 'trey', 'delphine']) {
    w.go(t, 'town_square');
    for (const v of VERBS) w.act(t, 'reviewing_stand', v);
    assert.ok(!stand(t).fresh && !taped(t), `${t} has to be told`);
  }
  w.go('maisie', 'town_square'); assert.ok(stand('maisie').fresh);
  const heard = () => JSON.stringify(g.inbox[g.tokens.trey]).includes('take a copy');
  assert.ok(!heard());
  w.act('maisie', 'reviewing_stand', 'look');
  assert.ok(taped('maisie') && !stand('maisie').fresh);
  w.act('maisie', 'reviewing_stand', 'look'); w.act('maisie', 'reviewing_stand', 'use');
  assert.ok(!heard(), 'nobody else is sent what she hears');
  playAct2(g);
  for (const id of ['same_walk', 'wrong_walk']) assert.ok(g.party.board.deductions.includes(id), id);
});
