// E3.4 The wrong apostrophe: Maisie sees which mark is wrong, Remy gets it out, and everybody there gets the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { brush } from '../public/js/art/kit.js';

const SQUARE = 'town_square';
const { inscription } = content.talks;
const film = content.scripts.minute_page;
const clue = content.clues.minute_page;
const monument = content.locations[SQUARE].hotspots.find((h) => h.id === 'monument');
const WORDS = "ERECTED 1891. ST. JUDE'S BEND NEVER FORGETS IT'S OWN.";
const node = (g, t) => g.view(t).talk?.key.split(':')[1];
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const holders = (g) => TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes('minute_page'));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}"`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };

/** Friday, everywhere found and everybody in the Square. */
function friday(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 3;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true }, flags);
  g.party.visited = Object.keys(content.locations);
  const w = guide(g);
  for (const t of who) w.go(t, SQUARE);
  return { g, w };
}
const find = (g, w) => { w.act('maisie', 'monument', 'use'); say(g, 'maisie', "The mark in IT'S."); };
const pry = (g, w) => { w.act('remy', 'monument', 'use'); say(g, 'remy', 'Get it out.'); };

test('she finds it, he gets it out, and everybody there has the page', () => {
  const { g, w } = friday();
  w.act('maisie', 'monument', 'use');
  say(g, 'maisie', "The mark in JUDE'S.", 'Look again.', 'NEVER FORGETS.', 'Look again.', "The mark in IT'S.", 'Let Remy in there.');
  assert.deepEqual(labels(g, 'maisie'), ['Leave it for now.'], 'she cannot do his part');
  assert.ok(g.as('remy', EV.TALK_FLOOR).ok);
  say(g, 'remy', 'Get it out.'); g.skipFilms();
  assert.deepEqual(holders(g), TOWNIE_IDS);
  assert.equal(g.view('trey').talk, null);
});

test('only the people who are there get it, and it can be pinned for the rest', () => {
  const { g, w } = friday();
  w.go('trey', 'cemetery');
  find(g, w); say(g, 'maisie', 'Leave it for now.'); w.go('maisie', 'cemetery');
  pry(g, w); g.skipFilms();
  assert.deepEqual(holders(g), ['remy', 'delphine']);
  w.pin('minute_page');
  assert.ok(g.party.board.pins.some((p) => p.id === 'minute_page'));
});

test('neither of them can do it alone, and nobody else can do it at all', () => {
  const { g, w } = friday();
  for (const t of ['trey', 'delphine', 'remy']) { w.act(t, 'monument', 'use'); assert.equal(g.view(t).talk, null, `${t}, before`); }
  w.go('remy', 'cemetery');
  find(g, w);
  assert.deepEqual(labels(g, 'maisie'), ['Leave it for now.'], 'Remy has to be there');
  say(g, 'maisie', 'Leave it for now.');
  for (const t of ['trey', 'delphine', 'maisie']) { w.act(t, 'monument', 'use'); assert.equal(g.view(t).talk, null, `${t}, after`); }
  assert.ok(!g.party.flags.page_found && holders(g).length === 0);
  w.go('remy', SQUARE); pry(g, w); g.skipFilms();
  assert.ok(holders(g).includes('remy'));
});

test('somebody else taking the floor cannot pick the mark for her', () => {
  const { g, w } = friday();
  w.act('maisie', 'monument', 'use');
  g.as('trey', EV.TALK_FLOOR);
  assert.deepEqual(labels(g, 'trey'), ['Leave it for now.']);
});

test('one player can do both by swapping', () => {
  const { g, w } = friday(['trey']);
  for (const t of ['maisie', 'remy']) w.go(t, SQUARE);
  find(g, w); say(g, 'maisie', 'Let Remy in there.');
  g.as('remy', EV.TALK_FLOOR); say(g, 'remy', 'Get it out.'); g.skipFilms();
  assert.ok(holders(g).includes('remy') && holders(g).includes('maisie'));
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    const x = playAct3(g, { until: 'page' });
    assert.ok(x.did('page_found') && g.party.board.deductions.includes('date_to_beat'));
  });
}

test('it can only be done once, and not before Friday', () => {
  const { g, w } = friday();
  g.party.act = 2;
  w.act('maisie', 'monument', 'use'); assert.equal(g.view('maisie').talk, null);
  g.party.act = 3;
  find(g, w); say(g, 'maisie', 'Let Remy in there.'); g.as('remy', EV.TALK_FLOOR); say(g, 'remy', 'Get it out.'); g.skipFilms();
  for (const t of ['maisie', 'remy']) { w.act(t, 'monument', 'use'); assert.equal(g.view(t).talk, null, t); }
});

test('a player dropping out, or a save in the middle of the film, loses nothing', () => {
  const { g, w } = friday();
  find(g, w); say(g, 'maisie', 'Let Remy in there.');
  g.engine.disconnect(g.party, g.tokens.maisie);
  g.as('remy', EV.TALK_FLOOR); say(g, 'remy', 'Get it out.');
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  g.skipFilms();
  assert.ok(holders(g).includes('remy') && holders(g).includes('trey'));
});

test('Tolliver and Pruitt have a reason not to see it, and it changes once they have gone', () => {
  const line = film.beats[0].cmds.find((c) => c.byFlag === 'tolliver_ran');
  assert.match(line.text, /Check, check.*can't see this side/);
  for (const [flags, want] of [[{}, /Check, check/], [{ tolliver_ran: true }, /nobody at all/]]) {
    const { g, w } = friday(TOWNIE_IDS, flags);
    find(g, w); say(g, 'maisie', 'Leave it for now.'); pry(g, w);
    assert.match(JSON.stringify(g.got(g.tokens.trey, EV.BEAT).at(-1)), want);
  }
});

test('the quiz tape helps, and is not needed', () => {
  const { g, w } = friday();
  g.party.townies.trey.notes.push('corrected_things');
  w.act('maisie', 'monument', 'use');
  assert.equal(g.as('trey', EV.TALK_PRESENT, { id: 'corrected_things' }).hit, true);
  assert.equal(node(g, 'maisie'), 'percy');
  const locks = JSON.stringify([monument, inscription.starts, Object.values(inscription.nodes).map((n) => n.choices)]);
  assert.doesNotMatch(locks, /corrected_things|pruitt_hunting|chisel_man|pedestal_call/);
});

test('a party that skips it is not held up', () => {
  const { g, w } = friday(['trey'], { rehearsal_seen: true });
  assert.equal(g.view('trey').objective.id, 'monument');
  w.act('trey', 'monument', 'look');
  assert.notEqual(g.view('trey').objective.id, 'monument', 'reading it is enough');
  assert.ok(!content.deductions.date_to_beat.needed);
});

test('the inscription is quoted in full, by everybody, and Act 1 is as it was', () => {
  const first = monument.look.find((r) => r.effects);
  for (const [t, l] of Object.entries(first.say)) assert.ok(l.includes(WORDS), t);
  assert.ok(inscription.nodes.words.text.includes(WORDS));
  assert.equal(monument.look.at(-1).say.maisie, "'Erected 1891.' The apostrophe on 'it's' is a choice.");
  assert.ok(monument.look.at(-1).say.default && !monument.look.at(-1).if);
});

test('nobody says the word, and the names are the ones in FACTS', () => {
  const words = JSON.stringify([monument, inscription, film, clue, content.deductions.date_to_beat]);
  assert.doesNotMatch(words, /forg(ed|er|ery|ing)\b|fake|fraud|backdat|bribe|stole|Pruitt/i);
  assert.ok(clue.title.length < 28 && clue.act === 3);
  const facts = fs.readFileSync('docs/FACTS.md', 'utf8').split('\n').find((l) => l.startsWith('- **The eight buyers**'));
  const names = clue.text.match(/paid in full\. (.*)\. One signature/)[1].split(', ');
  assert.equal(names.length, 8);
  for (const n of names) assert.ok(facts.includes(n), n);
  assert.match(JSON.stringify(film), /Hester Washington\. She's your great-great-grandmother/);
});

test('both film cards have a painting', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const c of film.beats.flatMap((b) => b.cmds).filter((y) => y.op === 'card')) for (const t of [0, 1, 6]) { calls = 0; CARDS[c.art](brush(ctx), t); assert.ok(calls > 20, c.art); }
});
