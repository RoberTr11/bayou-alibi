// E2.11 Act 2, start to finish, by one to four players. Every answer to Tolliver is in act2offers.test.js, and the monkey
// is in act2random.test.js: they are slow, and files run side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct1 } from './helpers/act1.js';
import { playAct2, ACT1_ONLY } from './helpers/act2.js';
import { monkey, mulberry, wednesday, without } from './helpers/monkey.js';
import { TOWNIE_IDS } from '../shared/protocol.js';

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can find everything in Act 2, and finish it`, () => {
    const g = wednesday(n);
    playAct2(g);
    assert.deepEqual([...g.party.board.deductions].sort(), Object.keys(content.deductions).filter((id) => content.deductions[id].act <= 2).sort());
    for (const [id, c] of Object.entries(content.clues)) if (c.act === 2 && !id.startsWith('offer_')) assert.ok(g.party.board.pins.some((p) => p.id === id), id);
    const { ending, objective } = g.view('trey');
    assert.equal(ending, null);
    assert.equal(objective.id, 'friday');
  });
}

test('a party that heads straight for the Police Jury can finish, then go back for the rest', () => {
  const g = localGame(['remy', 'delphine']);
  playAct1(g);
  const x = playAct2(g, { until: 'offers' });
  x.hear('heard_wendell');
  x.at('trey', 'police_jury', 'wendell', 'talk'); x.say('trey', 'We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.'); g.skipFilms();
  x.at('trey', 'police_jury', 'microphone', 'use'); x.say('trey', 'B.J. Tolliver killed Percy Landry.', "Here's what we've got.", "He did it. That's what we've got.", "We don't know how."); g.skipFilms();
  playAct2(g, { vote: 'boo' });
  assert.equal(g.party.flags.act2_walker_done, 'boo');
});

test('a mess made in Act 1 cannot lock Act 2 either: it only costs what Act 1 tells once', () => {
  const missed = new Set();
  for (let seed = 1; seed <= 16; seed++) {
    const g = localGame(TOWNIE_IDS.slice(0, 1 + (seed % 4)));
    try {
      playAct1(g, { until: ['hired', 'gideon_met', 'shard_1'][seed % 3] });
      monkey(g, mulberry(seed), 400);
      const x = playAct2(g);
      ACT1_ONLY.filter(x.lost).forEach((c) => missed.add(c));
    } catch (e) { e.message = `seed ${seed}: ${e.message}`; throw e; }
  }
  assert.ok(missed.has('chisel_man'), 'some of these parties never sat down with Sarge');
});

test('take out any key piece of Act 2, and the walkthrough notices', () => {
  const clues = Object.keys(content.clues).filter((id) => content.clues[id].act === 2 && !id.startsWith('offer_'));
  const pieces = [
    ...clues.map((id) => ['clue', id]),
    ['item', 'ghost_ear'], ['hold', 'cards'], ['hold', 'davit'], ['hold', 'ladder'],
    ...['apron_on', 'odalie_back', 'village_paid', 'village_ice', 'village_invited', 'plate_out', 'village_ate', 'village_washed', 'banner_clean', 'back_room_done', 'tailgate_sat', 'jury_signed', 'jury_lost'].map((f) => ['flag', f]),
    ['script', 'jury_vote'], ['vote', 'act2_walker'], ['script', 'headline_friday'], ['act', 3],
  ];
  for (const [key, id] of pieces) {
    const g = wednesday(4, without(key, id));
    assert.throws(() => playAct2(g), key === 'clue' ? new RegExp(id) : assert.AssertionError, `nobody missed ${key} ${id}`);
  }
});
