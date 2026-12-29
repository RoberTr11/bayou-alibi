// E3.5 Free Hope: before the page she is polite and the register stays shut. After it, it opens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { ERR, EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';

const PLACE = 'free_hope';
const loc = content.locations[PLACE];
const { hattie } = content.talks;
const clue = content.clues.free_hope_register;
const node = (g, t) => g.view(t).talk?.key.split(':')[1];
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const holders = (g) => TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes('free_hope_register'));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}"`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };
const show = (g, t, id = 'minute_page') => g.as(t, EV.TALK_PRESENT, { id });
const READ = ["In the General's monument.", "We'll clear off the table.", 'Let her read.'];

/** Friday, everywhere found and everybody in the churchyard. */
function friday(who = TOWNIE_IDS, { page = [], flags = {} } = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 3;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true }, flags);
  g.party.visited = Object.keys(content.locations);
  for (const t of page) g.party.townies[t].notes.push('minute_page');
  const w = guide(g);
  for (const t of who) w.go(t, PLACE);
  return { g, w };
}

test('the path is shut until Friday, in words, and then you can walk there and back', () => {
  const g = localGame(['trey']);
  g.as('trey', EV.PARTY_START); g.skipFilms();
  const w = guide(g);
  w.go('trey', 'town_square');
  for (const act of [1, 2]) {
    g.party.act = act;
    const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_free_hope' });
    assert.equal(r.code, ERR.LOCKED); assert.match(r.message, /Friday/);
  }
  g.party.act = 3;
  w.exit('trey', 'to_free_hope'); assert.equal(g.party.townies.trey.locationId, PLACE);
  w.exit('trey', 'to_town_square'); assert.equal(g.party.townies.trey.locationId, 'town_square');
});

test('before the page she is polite, and no way through the conversation opens the register', () => {
  const seen = new Set();
  const walk = (id) => { if (!id || seen.has(id)) return; seen.add(id); hattie.nodes[id].choices.forEach((c) => walk(c.next)); };
  walk('hello'); walk('again');
  assert.ok(seen.has('shut') && seen.has('where') && !seen.has('page') && !seen.has('match'));
  for (const id of seen) {
    assert.doesNotMatch(JSON.stringify(hattie.nodes[id]), /register_open|free_hope_register|Hester|1867/, id);
    assert.deepEqual(hattie.nodes[id].present, [{ id: 'minute_page', next: 'page' }], `${id} should take the page`);
  }
  const { g, w } = friday();
  w.act('trey', 'hattie', 'talk');
  assert.equal(show(g, 'trey').code, ERR.NO_ITEM, 'you cannot show what you do not have');
  say(g, 'trey', 'Does the church keep any old books?', 'Put away where?', "We'll let you work.");
  assert.equal(holders(g).length, 0);
});

test('shown the page, she opens it, and everybody there has the note', () => {
  const { g, w } = friday(TOWNIE_IDS, { page: ['remy'] });
  w.go('delphine', 'cemetery');
  w.act('remy', 'hattie', 'talk');
  assert.equal(show(g, 'remy').hit, true);
  assert.equal(holders(g).length, 0);
  say(g, 'remy', 'Do you know those names?', ...READ);
  assert.deepEqual(holders(g), ['remy', 'maisie', 'trey']);
  say(g, 'remy', 'Will you read it out loud?', 'And if they say yes?', "Yes, ma'am.", 'Pay the lady.');
  assert.equal(g.view('remy').talk, null);
  w.go('delphine', PLACE); w.act('delphine', 'hattie', 'talk');
  assert.equal(node(g, 'delphine'), 'after');
  assert.ok(holders(g).includes('delphine'), 'whoever missed it can still see the book');
});

test('a page on the board will do, whoever is holding it', () => {
  const { g, w } = friday(TOWNIE_IDS, { page: ['remy'] });
  w.pin('minute_page');
  w.act('trey', 'hattie', 'talk');
  assert.equal(show(g, 'trey').hit, true);
});

test('afterwards everything she had to say is still there, and the book is not opened twice', () => {
  const { g, w } = friday(['trey'], { page: ['trey'], flags: { register_open: true, hattie_met: true } });
  w.act('trey', 'hattie', 'talk');
  say(g, 'trey', 'We saw the notices.', 'Would you fight it again?', 'Who are all the boxes for?');
  assert.equal(show(g, 'trey').hit, false);
  assert.ok(!labels(g, 'trey').includes('Does the church keep any old books?'));
  for (const id of ['plates', 'notices', 'fight']) for (const k of ['text', 'reads', 'mood']) assert.deepEqual(hattie.nodes[`${id}_after`][k], hattie.nodes[id][k], `${id}: change both`);
});

test('a player dropping out, or a save half way down the page, loses nothing', () => {
  const { g, w } = friday(TOWNIE_IDS, { page: ['maisie'] });
  w.act('maisie', 'hattie', 'talk'); show(g, 'maisie'); say(g, 'maisie', READ[0]);
  g.engine.disconnect(g.party, g.tokens.maisie);
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  if (!g.view('maisie').talk) { w.act('maisie', 'hattie', 'talk'); show(g, 'maisie'); say(g, 'maisie', READ[0]); }
  g.as('maisie', EV.TALK_FLOOR);
  say(g, 'maisie', ...READ.slice(1));
  assert.equal(holders(g).length, 4);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    const x = playAct3(g, { until: 'register' });
    assert.ok(x.did('register_open') && g.party.board.deductions.includes('same_eight'));
  });
}

test('going there is enough for the goal, and nothing hangs on the rest', () => {
  const { g, w } = friday(['trey']);
  assert.notEqual(g.view('trey').objective.id, 'free_hope');
  w.go('trey', 'town_square');
  g.party.flags.free_hope_seen = undefined;
  assert.equal(g.view('trey').objective.id, 'free_hope');
  assert.ok(!content.deductions.same_eight.needed);
});

test('the names and the order are the ones in FACTS, in the note and out loud', () => {
  const facts = fs.readFileSync('docs/FACTS.md', 'utf8').split('\n').find((l) => l.startsWith('- **The eight buyers**'));
  const names = facts.match(/register: (.*?)\. Hester/)[1].split(', ');
  assert.equal(names.length, 8);
  for (const text of [clue.text, content.clues.minute_page.text, hattie.nodes.match.text]) {
    const at = names.map((n) => text.indexOf(n));
    assert.ok(at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), text);
  }
  assert.ok(clue.title.length < 28 && clue.act === 3);
});

test('she never promises, and nobody says the word', () => {
  assert.match(hattie.nodes.read_out.text, /^"No,"/);
  assert.match(hattie.nodes.read_out.text, /knock on every door.*standing there/);
  const words = JSON.stringify([loc, hattie, clue, content.deductions.same_eight]);
  assert.doesNotMatch(words, /forg(ed|er|ery|ing)\b|fake|fraud|backdat|bribe|stole|Tolliver|Pruitt/i);
});

test('every townie has their own line for everything in the churchyard', () => {
  for (const id of ['school', 'church', 'bell', 'cornerstone', 'plates_table', 'yellow_house', 'porch_folks', 'survey_stake', 'hattie']) {
    const { say: s } = [...loc.hotspots, ...loc.npcs].find((h) => h.id === id).look.at(-1);
    for (const t of TOWNIE_IDS) assert.ok(s[t], `${t}: ${id}`);
  }
});
