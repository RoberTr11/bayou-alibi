// E2.6 Listen and compare: the boat's rhythm, and the string that ties it to Tolliver's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { EV } from '../shared/protocol.js';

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
