// E3.6 The eye the sun likes better: a loupe on loan, a bag that stays in the tray, and a picture from March.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';

const { cut_garnet: stone, bank_eyes: eyes } = content.clues;
const card = content.deductions.two_in_march;
const talk = content.talks.odalie_back;
const BORROW = 'Could we borrow a magnifying glass?';
const GONE = 'Somebody walked off with your glass.';
const RETURN = 'We brought your glass back.';
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const knows = (g, id) => TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes(id));
const has = (g) => TOWNIE_IDS.filter((t) => g.party.townies[t].inventory.includes('loupe'));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}"`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };
const heard = (g, t) => (g.inbox[g.tokens[t]] ?? []).filter((m) => m.event === EV.SAY).map((m) => m.payload.text);

/** Friday, everywhere found, and Odalie already in back. */
function friday(who = TOWNIE_IDS, flags = {}, act = 3) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, tray_seen: true, odalie_back: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true }, flags);
  g.party.visited = Object.keys(content.locations);
  return { g, w: guide(g) };
}
const borrow = (g, w, t) => { w.go(t, 'botanica_back'); w.act(t, 'odalie', 'talk'); say(g, t, BORROW, 'Thank you, Odalie.'); };
/** Everybody into the jail, one of them on the phone, one with the glass. */
function peek(g, w, caller, t) {
  w.go(t, 'parish_jail'); w.go(caller, 'parish_jail');
  w.act(caller, 'payphone', 'use'); w.act(t, 'evidence_tray', 'use', 'loupe');
}

test('she lends it on Friday and not before, whichever way the conversation starts', () => {
  for (const salve_told of [false, true]) {
    for (const act of [2, 3]) {
      const { g, w } = friday(['trey'], { salve_told }, act);
      w.go('trey', 'botanica_back'); w.act('trey', 'odalie', 'talk');
      assert.equal(labels(g, 'trey').includes(BORROW), act === 3, `act ${act}`);
      assert.ok(!labels(g, 'trey').includes(GONE) && !labels(g, 'trey').includes(RETURN));
    }
  }
});

test('it goes back, and can be borrowed again; or it does not, and nobody minds', () => {
  const { g, w } = friday(['trey']);
  borrow(g, w, 'trey'); assert.deepEqual(has(g), ['trey']);
  w.act('trey', 'odalie', 'talk'); assert.ok(!labels(g, 'trey').includes(BORROW));
  say(g, 'trey', RETURN, 'Thank you, Odalie.'); assert.deepEqual(has(g), []);
  borrow(g, w, 'trey'); assert.deepEqual(has(g), ['trey']);
  assert.match(talk.nodes.glass_when.text, /If you forget/);
});

test('somebody can walk off with it, and there is still only one', () => {
  const { g, w } = friday();
  borrow(g, w, 'remy'); w.go('remy', 'cemetery');
  w.go('trey', 'botanica_back'); w.act('trey', 'odalie', 'talk');
  say(g, 'trey', GONE, 'Thank you, Odalie.');
  assert.deepEqual(has(g), ['trey']);
});

test('the sheriff has to be on the phone, and somebody else has to be holding it', () => {
  const { g, w } = friday(['remy', 'trey']);
  borrow(g, w, 'remy');
  w.go('remy', 'parish_jail'); w.go('trey', 'parish_jail');
  w.act('remy', 'evidence_tray', 'use', 'loupe');
  w.act('remy', 'payphone', 'use'); w.act('remy', 'evidence_tray', 'use', 'loupe');
  assert.deepEqual(knows(g, 'cut_garnet'), []);
  w.act('trey', 'payphone', 'use');
  w.act('remy', 'evidence_tray', 'use'); assert.match(heard(g, 'remy').at(-1), /little glass/);
  assert.deepEqual(knows(g, 'cut_garnet'), []);
  w.act('remy', 'evidence_tray', 'use', 'loupe');
  assert.deepEqual(knows(g, 'cut_garnet'), ['remy'], 'whoever looked, and nobody else');
  assert.deepEqual(knows(g, 'dry_wallet'), [], 'the wallet is old news');
  assert.ok(!heard(g, 'trey').some((l) => /no hole/.test(l)), 'and it was whispered');
  w.act('remy', 'evidence_tray', 'take');
  assert.deepEqual(g.party.townies.remy.inventory.filter((i) => i !== 'loupe'), content.townies.remy.items ?? [], 'nothing leaves the tray');
});

test('a tray nobody opened until Friday still gives everything in it', () => {
  const { g, w } = friday(['maisie', 'trey'], { tray_seen: undefined });
  borrow(g, w, 'maisie'); peek(g, w, 'trey', 'maisie');
  for (const id of ['dry_wallet', 'red_bead', 'cut_garnet']) assert.deepEqual(knows(g, id), ['maisie'], id);
  assert.ok(g.party.flags.tray_seen);
});

test('Maisie sees two eyes on Friday, and the others only see a window', () => {
  const { g, w } = friday();
  for (const t of TOWNIE_IDS) w.go(t, 'town_square');
  const fresh = (t) => g.view(t).targets.find((x) => x.id === 'bank_photo').fresh;
  assert.ok(fresh('maisie') && !fresh('remy'));
  for (const t of ['remy', 'trey', 'delphine']) w.act(t, 'bank_photo', 'look');
  assert.deepEqual(knows(g, 'bank_eyes'), []);
  w.act('maisie', 'bank_photo', 'look');
  assert.deepEqual(knows(g, 'bank_eyes'), ['maisie']); assert.ok(!fresh('maisie'));
  const b = friday(['maisie'], {}, 2);
  b.w.go('maisie', 'town_square'); b.w.act('maisie', 'bank_photo', 'look');
  assert.deepEqual(knows(b.g, 'bank_eyes'), [], 'not before Friday');
  assert.ok(!b.g.party.flags.window_seen);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct3(g, { until: 'eye' });
    assert.ok(g.party.board.deductions.includes('two_in_march'));
  });
}

test('a player dropping out with the glass, or a save, loses nothing', () => {
  const { g, w } = friday(['trey', 'remy']);
  borrow(g, w, 'remy');
  g.engine.disconnect(g.party, g.tokens.remy);
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  g.engine.connect(g.party, g.tokens.trey);
  peek(g, w, 'trey', 'remy');
  assert.deepEqual(knows(g, 'cut_garnet'), ['remy']);
});

test('anybody looking in the window is enough for the goal, and nothing hangs on the rest', () => {
  const { g, w } = friday(['trey']);
  assert.equal(g.view('trey').objective.id, 'window');
  g.party.flags.stone_seen = true;
  assert.equal(g.view('trey').objective.id, 'window', 'the loupe does not stand in for the window');
  w.go('trey', 'town_square'); w.act('trey', 'bank_photo', 'look');
  assert.notEqual(g.view('trey').objective.id, 'window');
  assert.ok(!card.needed);
});

test('nobody says where the red one came from', () => {
  for (const c of [stone, eyes]) assert.ok(c.title.length < 28 && c.act === 3);
  assert.doesNotMatch(JSON.stringify(stone), /cane|alligator|tolliver|\beyes?\b/i);
  assert.doesNotMatch(JSON.stringify(eyes), /garnet|bead|tray|stone|missing|glass/i);
  assert.doesNotMatch(card.text, /tolliver|cane|came from|fell|lost|missing|belongs|glass/i);
  const tray = content.locations.parish_jail.hotspots.find((h) => h.id === 'evidence_tray');
  const glass = Object.entries(talk.nodes).filter(([id]) => /^glass/.test(id));
  assert.equal(glass.length, 4);
  assert.doesNotMatch(JSON.stringify([tray, glass, content.items.loupe]), /cane|alligator|tolliver/i);
});
