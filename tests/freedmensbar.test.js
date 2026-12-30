// E3.12 Freedmen's Bar: off the tug, "Took a week", three arrests, and what the sheriff does afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct3 } from './helpers/act3.js';
import { restart, won } from './helpers/trial.js';
import { guide } from './helpers/act1.js';
import { passes } from '../game/effects.js';
import { EV, ERR, LIMITS, TOWNIE_IDS } from '../shared/protocol.js';
import { CARDS } from '../public/js/art/cards.js';
import * as free from '../public/js/art/scenesFree.js';
import { brush } from '../public/js/art/kit.js';

const BAR = 'freedmens_bar';
const ENDS = { bank_wades: { won_silver: true, won_gold: true }, bank_waits: { won_silver: true }, bank_door: {} };
const JOSIE = { front_seat: { josie_called: true }, black_book: { josie_book: true, book_given: true }, nothing: {} };
const SEATS = ['trey', 'maisie', 'remy', 'delphine'];
const LINES = [...Object.keys(ENDS), 'front_seat', 'black_book', 'pruitt_tells', 'step_off'];
const talkOf = (g) => g.party.talks[BAR];
const films = (g, t) => [...new Set(g.got(g.tokens[t], EV.BEAT).map((b) => b.scriptId))];
const seen = (g, t) => JSON.stringify(g.got(g.tokens[t], EV.BEAT));

/** On the deck of the tug, the river behind them. */
function tug(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.as(who[0], EV.DEBUG_JUMP, { act: 3, locationId: 'dolores_ann', flags: { hired: true, gideon_met: true, act1_cane_done: 'sarge', act2_walker_done: 'tolliver', act2_walker_tolliver: true, jury_signed: true, jury_lost: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, ...flags } });
  return { g, w: guide(g), t: who[0] };
}
function bar(who, flags) { const x = tug(who, flags); x.w.act(x.t, 'the_sand', 'use'); x.g.skipFilms(); return x; }
function toTheWeek(x) { x.w.act(x.t, 'pruitt', 'talk'); choose(x, "You weren't there, Lyle."); choose(x, 'Go ahead, Lyle.'); assert.equal(x.g.party.cutscene.id, 'pruitt_tells'); return x; }
function choose({ g, t }, label) { const c = g.view(t).talk.choices.find((y) => y.label === label); assert.ok(c, label); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok); }
const skip = (g, t) => g.send(g.tokens[t], EV.SCRIPT_SKIP);
const settled = (g, t) => {
  assert.ok(g.party.flags.arrested); assert.equal(g.party.cutscene, null); assert.deepEqual(g.party.queue, []); assert.deepEqual(g.party.talks, {});
  assert.equal(g.view(t).objective.id === 'bar', false); for (const id of TOWNIE_IDS) assert.equal(g.party.townies[id].locationId, BAR, id);
};

for (const n of [1, 2, 3, 4]) for (const [end, tier] of Object.entries(ENDS)) for (const [after, josie] of Object.entries(JOSIE)) {
  test(`${n} playing, ${end}, ${after}`, () => {
    const who = SEATS.slice(0, n); const x = tug(who, { ...tier, ...josie }); const { g, w, t } = x; const before = won(g);
    assert.equal(g.view(t).objective.id, 'bar');
    w.act(t, 'the_sand', 'use'); g.advance(10 * 60000); // nobody touches a thing
    assert.equal(g.party.cutscene, null); assert.equal(g.view(t).objective.id, 'bar');
    toTheWeek(x); g.advance(20 * 60000);
    settled(g, t); assert.deepEqual(won(g), before, 'the result was settled at the trial');
    for (const p of who) {
      assert.deepEqual(films(g, p).filter((s) => LINES.includes(s)), ['step_off', 'pruitt_tells', end, ...(after === 'nothing' ? [] : [after])]);
      assert.match(seen(g, p), /Took a week/); assert.match(seen(g, p), /kept this town alive/); assert.match(seen(g, p), /what I told myself/);
    }
    assert.doesNotMatch(JSON.stringify([g.view(t), g.got(g.tokens[t], EV.BEAT)]), /won_|\bgold\b|\bsilver\b|bronze/i);
  });
}

test('one place at a time: the tug lets go when they step onto the bar', () => {
  const { g, w, t } = tug(['maisie', 'remy']); g.party.visited = Object.keys(content.locations);
  const gathering = () => Object.values(content.locations).filter((l) => l.gathers && passes(g.party, 'remy', l.gathers.if)).map((l) => l.id);
  assert.deepEqual(gathering(), ['dolores_ann']);
  w.act(t, 'the_sand', 'use'); g.skipFilms();
  assert.deepEqual(gathering(), [BAR]);
  for (const id of TOWNIE_IDS) assert.equal(g.party.townies[id].locationId, BAR);
  for (const locationId of ['dolores_ann', 'courthouse_steps', 'town_square']) { const r = g.as(t, EV.TRAVEL, { locationId }); assert.equal(r.code, ERR.LOCKED); assert.match(r.message, /water on every side/); }
});

test('one player skipping never takes "Took a week" from anybody else, or the quiet after it', () => {
  const [, week] = content.scripts.pruitt_tells.beats;
  assert.ok(week.keep); assert.match(week.cmds.at(-2).text, /^"Took a week\."$/); assert.deepEqual(week.cmds.at(-1), { op: 'wait', ms: 5000 }, 'the room after it is inside the same beat');
  const spoken = week.cmds.reduce((ms, c) => ms + (c.ms ?? 2400 + c.text.length * 70), 0); assert.ok(spoken < LIMITS.BEAT_TIMEOUT_MS / 2, 'and the clock does not cut it off');
  for (const n of [2, 3, 4]) {
    const who = SEATS.slice(0, n); const { g } = toTheWeek(bar(who)); const [slow, ...rest] = who;
    for (let i = 0; i < 6; i++) for (const p of rest) skip(g, p);
    assert.equal(g.party.cutscene.beat, 0, 'they wait for the reading, too');
    g.send(g.tokens[slow], EV.SCRIPT_DONE, { scriptId: 'pruitt_tells', beat: 0 });
    for (let i = 0; i < 6; i++) for (const p of rest) skip(g, p);
    assert.deepEqual([g.party.cutscene.id, g.party.cutscene.beat], ['pruitt_tells', 1]);
    g.send(g.tokens[slow], EV.SCRIPT_DONE, { scriptId: 'pruitt_tells', beat: 1 });
    assert.equal(g.party.cutscene.beat, 2);
  }
});

test('the exchange cannot be skipped out from under anybody either, and each of them gets one line', () => {
  for (const id of Object.keys(ENDS)) {
    const { beats } = content.scripts[id]; const said = beats.flatMap((b) => b.cmds.filter((c) => c.op === 'say').map((c) => [c.name, c.text, b.keep]));
    assert.deepEqual(said, [['B.J. Tolliver', '"I kept this town alive, Delmar."', true], ['Sheriff Mouton', '"That\'s what I told myself."', true]], id);
  }
  const rest = JSON.stringify([content.talks.pruitt, content.scripts.pruitt_tells, content.scripts.front_seat, content.scripts.black_book, content.locations[BAR]]);
  assert.doesNotMatch(rest, /\\"[^"]*\\" says B\.J\. Tolliver|"name":"B\.J\. Tolliver","text"/, 'he has no other line');
  assert.doesNotMatch(JSON.stringify(content.scripts.pruitt_tells), /I did it/);
});

test('his conversation cannot be left, and picks up where it was', () => {
  for (const node of Object.values(content.talks.pruitt.nodes)) assert.ok(node.mustFinish);
  for (const first of ["You weren't there, Lyle.", 'Say nothing.']) for (const last of ['Go ahead, Lyle.', 'Wait.']) {
    const x = bar(['remy', 'trey']); const { g, w, t } = x;
    w.act(t, 'pruitt', 'talk'); assert.equal(g.as(t, EV.TALK_LEAVE).code, ERR.LOCKED); assert.equal(talkOf(g).node, 'told');
    restart(g); assert.equal(talkOf(g), undefined); w.act(t, 'pruitt', 'talk'); assert.equal(talkOf(g).node, 'told');
    choose(x, first); assert.equal(g.as(t, EV.TALK_LEAVE).code, ERR.LOCKED);
    restart(g);
    assert.ok(!g.view(t).targets.some((y) => y.id === 'pruitt'), 'he is sitting down now');
    w.act(t, 'pruitt_sitting', 'talk'); assert.equal(talkOf(g).node, 'sat', 'and nobody orders him twice');
    choose(x, last); g.skipFilms(); settled(g, t);
  }
});

test('a dropped player, or all of them, or a restart on any beat, strands nobody', () => {
  const base = { ...ENDS.bank_door, ...JOSIE.black_book };
  let x = bar(['remy', 'trey', 'maisie'], base); // whoever is talking drops out
  x.w.act('remy', 'pruitt', 'talk'); x.g.engine.disconnect(x.g.party, x.g.tokens.remy);
  assert.notEqual(talkOf(x.g).floor, 'remy'); x.t = talkOf(x.g).floor; choose(x, 'Say nothing.'); choose(x, 'Wait.');
  x.g.engine.disconnect(x.g.party, x.g.tokens.maisie); x.g.skipFilms(); settled(x.g, 'trey');
  x = bar(['trey', 'maisie'], base); // everybody does
  x.w.act('trey', 'pruitt', 'talk'); for (const p of ['trey', 'maisie']) x.g.engine.disconnect(x.g.party, x.g.tokens[p]);
  x.g.engine.connect(x.g.party, x.g.tokens.maisie); x.t = 'maisie'; toTheWeek(x); x.g.skipFilms(); settled(x.g, 'maisie');
  for (const tier of Object.values(ENDS)) for (const josie of Object.values(JOSIE)) {
    const { g, t } = toTheWeek(bar(['trey', 'maisie'], { ...tier, ...josie }));
    for (let i = 0; i < 30 && g.party.cutscene; i++) { restart(g); const { id, beat } = g.party.cutscene; for (const p of ['trey', 'maisie']) g.send(g.tokens[p], EV.SCRIPT_DONE, { scriptId: id, beat }); }
    settled(g, t);
  }
  const { g, w, t } = tug(['trey']); w.act(t, 'the_sand', 'use'); restart(g); g.skipFilms(); assert.ok(g.party.flags.on_bar);
});

test('everybody hears who walked the deck, and only a party that wrote his name down hears that', () => {
  const line = content.scripts.pruitt_tells.beats.flatMap((b) => b.cmds).find((c) => c.byFlag); assert.deepEqual(Object.keys(line.options), ['pruitt']);
  for (const who of ['tolliver', 'boo', 'wendell', 'pruitt']) {
    const x = toTheWeek(bar(['trey'], { act2_walker_done: who })); x.g.advance(20 * 60000);
    const s = seen(x.g, 'trey'); assert.equal(s.includes('You wrote his name down'), who === 'pruitt'); assert.equal(s.includes("So that's who was up"), who !== 'pruitt');
  }
});

test('nobody but Delphine sees Percy, or is told what he said', () => {
  const x = bar(['trey', 'delphine']); const { g } = x;
  const has = (t) => g.view(t).targets.some((y) => y.id === 'green_ghost'); assert.deepEqual([has('trey'), has('delphine')], [false, true]);
  toTheWeek(x); g.advance(20 * 60000);
  assert.match(seen(g, 'delphine'), /Sunday week/); assert.doesNotMatch(seen(g, 'trey'), /Sunday week|Percy/);
});

test('who is standing there afterwards agrees with the films', () => {
  const ids = (g) => g.view('trey').targets.map((y) => y.id);
  for (const [k, josie] of Object.entries(JOSIE)) {
    const x = bar(['trey'], josie); const early = ids(x.g); for (const id of ['tolliver', 'levee', 'sheriff_mouton', 'pruitt']) assert.ok(early.includes(id), id); for (const id of ['zelda', 'gideon', 'levee_crowd', 'white_hat']) assert.ok(!early.includes(id), id);
    toTheWeek(x); x.g.skipFilms(); const late = ids(x.g);
    assert.ok(!late.includes('tolliver')); assert.ok(late.includes('levee_crowd') && late.includes('zelda'));
    assert.equal(late.includes('gideon'), k !== 'front_seat', 'he has the front seat'); assert.equal(late.includes('sheriff_mouton'), k !== 'black_book', 'he is reading');
    for (const id of late) for (const verb of ['look', 'talk']) assert.ok(x.g.as('trey', EV.ACT, { targetId: id, verb }).ok); x.g.advance(60000); assert.deepEqual(x.g.party.talks, {});
  }
  assert.ok(!content.game.sprites.tolliver_no_cane.cane, 'the cane is on the courthouse rail');
  assert.doesNotMatch(JSON.stringify(content.locations[BAR]), /you win|well done|knew it all along|congratul/i);
});

test('the bar and its films have paintings', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  const used = new Set(LINES.flatMap((s) => content.scripts[s].beats.flatMap((b) => b.cmds.filter((c) => c.op === 'card').map((c) => c.art))));
  for (const id of used) for (const t of [0, 1.3, 9]) { calls = 0; CARDS[id](brush(ctx), t); assert.ok(calls > 20, id); }
  calls = 0; free[BAR](brush(ctx), 960); assert.ok(calls > 100);
  for (const { key } of content.locations[BAR].props) { calls = 0; free[key](brush(ctx), false); assert.equal(calls, 0); free[key](brush(ctx), true); assert.ok(calls > 3, key); }
});

for (const n of [1, 4]) test(`${n} playing: from the first night to the back of the cruiser`, () => {
  const g = localGame(SEATS.slice(0, n)); playAct3(g);
  assert.ok(g.party.flags.arrested); assert.deepEqual(won(g), ['won_silver', 'won_gold']);
});
