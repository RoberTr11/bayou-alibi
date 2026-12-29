// E3.7 The Mayor's headache: a perfect alibi, a box that isn't bunting, and a party that can walk right by it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { bunting_box as paint } from '../public/js/art/scenesDark.js';
import { brush } from '../public/js/art/kit.js';

const SQUARE = 'town_square';
const { mayor: talk } = content.talks;
const loc = content.locations[SQUARE];
const clue = content.clues.mayor_box;
const ASK = "How's your headache?";
const TREY = 'The night man says he held your ladder.';
const MAISIE = 'You signed out a box, at twenty past nine.';
const WHY = 'You must have had a reason.';
const OPEN = ["So what's in the box?", "What's the green one?"];
const REST = ['What were you going to do with them?', 'You could read it to them.', "We'll be in the front."];
const node = (g, t) => g.view(t).talk?.key.split(':')[1];
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const sees = (g, t, id) => g.view(t).targets.find((x) => x.id === id);
const knows = (g) => TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes('mayor_box'));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}"`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };
const heard = (g, t) => (g.inbox[g.tokens[t]] ?? []).filter((m) => m.event === EV.SAY).map((m) => m.payload.text);

/** Friday in the Square, everywhere found. */
function friday(who = TOWNIE_IDS, flags = {}, act = 3) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true }, flags);
  g.party.visited = Object.keys(content.locations);
  const w = guide(g);
  for (const t of who) w.go(t, SQUARE);
  return { g, w };
}

test('Trey has the rumor and Maisie has the sheet, and either will do', () => {
  for (const [t, line] of [['trey', TREY], ['maisie', MAISIE]]) {
    const { g, w } = friday([t]);
    w.act(t, 'mayor', 'talk'); say(g, t, ASK);
    assert.equal(labels(g, t).filter((l) => l === TREY || l === MAISIE).length, 1);
    say(g, t, line, WHY, 'Who sanded it off?', 'Who was she to you?', ...OPEN);
    assert.deepEqual(knows(g).includes(t), true);
    say(g, t, ...REST); assert.equal(g.view(t).talk, null);
  }
});

test('anybody can ask, the others are told who to fetch, and after that anybody can go on', () => {
  for (const t of ['remy', 'delphine']) {
    const { g, w } = friday([t, 'trey']);
    w.act(t, 'mayor', 'talk'); say(g, t, ASK);
    assert.ok(!labels(g, t).includes(TREY) && !labels(g, t).includes(MAISIE));
    say(g, t, "Isn't that box heavy?"); assert.match(g.view(t).talk.text, /Trey.*Maisie/);
    say(g, t, "We'll let you get on.");
    w.act('trey', 'mayor', 'talk'); say(g, 'trey', ASK, TREY, "That's stealing, Mayor.", "We'll let you count.");
    assert.deepEqual(knows(g), []);
    w.act(t, 'mayor', 'talk'); assert.equal(node(g, t), 'ladder_again');
    say(g, t, WHY, 'Who was she to you?', ...OPEN);
    assert.ok(knows(g).includes(t) && knows(g).includes('trey'), 'everybody standing there has the note');
  }
});

test('being hard on her costs a line and nothing else', () => {
  const { g, w } = friday(['trey']);
  w.act('trey', 'mayor', 'talk');
  say(g, 'trey', ASK, TREY, "That's stealing, Mayor.", "We're sorry. You must have had a reason.");
  assert.equal(node(g, 'trey'), 'reason');
});

test('whoever was not there can have the note from her afterwards, and a save keeps it', () => {
  const { g, w } = friday(['trey', 'maisie']);
  w.go('maisie', 'cemetery');
  w.act('trey', 'mayor', 'talk'); say(g, 'trey', ASK, TREY, WHY, 'Who was she to you?', ...OPEN);
  assert.ok(!knows(g).includes('maisie'));
  g.as('trey', EV.TALK_LEAVE); // walks off in the middle
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  w.go('maisie', SQUARE); w.act('maisie', 'mayor', 'talk');
  assert.equal(node(g, 'maisie'), 'after'); assert.match(g.view('maisie').talk.text, /dusk/);
  assert.ok(knows(g).includes('maisie'));
});

test('the oak has something new to say afterwards, to Delphine most of all', () => {
  const { g, w } = friday(['delphine']);
  w.act('delphine', 'hanging_oak', 'look'); const before = heard(g, 'delphine').at(-1);
  assert.match(before, /in the bark/);
  g.party.flags.mayor_told = true;
  w.act('delphine', 'hanging_oak', 'look'); const after = heard(g, 'delphine').at(-1);
  assert.notEqual(after, before); assert.match(after, /Odile/);
});

test('she is there on Friday only, and not in the Square to see him run', () => {
  for (const act of [1, 2, 3]) { const { g } = friday(['trey'], {}, act); for (const id of ['mayor', 'bunting_box']) assert.equal(Boolean(sees(g, 'trey', id)), act === 3, `${id}, act ${act}`); }
  for (const [flags, there] of [[{ hive_set: true }, true], [{ lure_set: true }, true], [{ hive_set: true, lure_set: true }, false], [{ hive_set: true, lure_set: true, tolliver_ran: true }, true], [{ tolliver_ran: true }, true]]) {
    const { g } = friday(['trey'], flags);
    for (const id of ['mayor', 'bunting_box']) assert.equal(Boolean(sees(g, 'trey', id)), there, `${id} ${JSON.stringify(flags)}`);
  }
  const { g, w } = friday(['trey'], { hive_set: true });
  w.act('trey', 'mayor', 'talk'); assert.ok(g.view('trey').talk);
  g.party.flags.lure_set = true; g.engine.flush(g.party);
  assert.equal(g.view('trey').talk, null, 'she does not go on talking from the courthouse');
  g.party.flags.tolliver_ran = true;
  w.act('trey', 'mayor', 'talk'); assert.equal(node(g, 'trey'), 'again');
});

test('a party can walk right by her: no goal, no deduction, nothing else that asks', () => {
  const { g } = friday(['trey']);
  assert.doesNotMatch(JSON.stringify(content.objectives.map((o) => [o.if, o.done])), /mayor/);
  assert.doesNotMatch(JSON.stringify(content.deductions), /mayor_box/);
  assert.notEqual(g.view('trey').objective.id, 'window', 'the day goes on without her');
  const flags = /"flag":"mayor_/;
  for (const [id, l] of Object.entries(content.locations)) for (const h of [...l.hotspots, ...l.npcs]) if (!['mayor', 'bunting_box', 'hanging_oak'].includes(h.id)) assert.doesNotMatch(JSON.stringify(h), flags, `${id}/${h.id}`);
  for (const [id, x] of Object.entries(content.talks)) if (id !== 'mayor') assert.doesNotMatch(JSON.stringify(x), flags, id);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct3(g, { until: 'mayor' });
    assert.ok(knows(g).length && g.party.flags.mayor_told);
  });
}

test('she is nobody\'s suspect, and the note says only what was in the box', () => {
  assert.ok(clue.title.length < 28 && clue.act === 3);
  assert.doesNotMatch(clue.text, /tolliver|odile|witch|stole|illegal|poison|because/i);
  assert.doesNotMatch(JSON.stringify(talk.nodes), /percy|landry|tolliver|garnet|limp|killed|murder/i);
  for (const v of Object.values(content.votes)) assert.ok(!v.options.some((o) => /mayor|fontenot/i.test(o.id + o.label)));
  for (const id of ['ladder', 'signed']) assert.match(talk.nodes[id].text, /flashlight in my teeth/);
});

test('the box has a painting, and she and it can both be tapped', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  paint(brush(ctx), false); assert.equal(calls, 0); paint(brush(ctx), true); assert.ok(calls > 5);
  const her = loc.npcs.find((n) => n.id === 'mayor').pos[0];
  const box = loc.hotspots.find((h) => h.id === 'bunting_box').rect;
  const row = loc.exits.find((e) => e.id === 'to_plant_row').rect;
  assert.ok(row[0] + row[2] < her - 16 && her + 16 < box[0]);
});
