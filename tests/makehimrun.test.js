// E3.3 Make Him Run: a hive, a jar, a hold and one frame. Nothing times out, and the frame is only spent when it works.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { guide2 } from './helpers/act2.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { brush } from '../public/js/art/kit.js';
import * as dark from '../public/js/art/scenesDark.js';

const SQUARE = 'town_square';
const { rehearsal, driver, last_frame: frame } = content.talks;
const film = content.scripts.make_him_run;
const sees = (g, t, id) => g.view(t).targets.find((x) => x.id === id);
const node = (g, t) => g.view(t).talk?.key.split(':')[1];
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const has = (g, item) => TOWNIE_IDS.filter((t) => g.party.townies[t].inventory.includes(item));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}"`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };

/** Friday, everywhere found and everybody in the Square. */
function friday(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 3;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, odalie_back: true }, flags);
  g.party.visited = Object.keys(content.locations);
  const w = guide(g);
  for (const t of who) w.go(t, SQUARE);
  return { g, w };
}
const READY = { hive_set: true, lure_set: true };
const chat = (g, w) => { w.act('trey', 'pruitt', 'talk'); say(g, 'trey', labels(g, 'trey')[0], "Go on. I'm listening."); assert.equal(g.party.townies.trey.hold, 'driver'); };
const wander = (g) => assert.ok(g.as('trey', EV.MOVE_TO, { x: 300, y: 320 }).ok);
const shoot = (g, w) => { w.act('maisie', 'news_box', 'use'); say(g, 'maisie', 'Pull the string.', 'Wait for it.', 'Now!'); };

test('he and his driver are there on Friday, and not on Wednesday, and nobody else has come', () => {
  for (const act of [2, 3]) {
    const { g } = friday(['trey']);
    g.party.act = act;
    for (const id of ['tolliver', 'pruitt', 'golf_cart']) assert.equal(Boolean(sees(g, 'trey', id)), act === 3, `${id}, act ${act}`);
    assert.ok(!sees(g, 'trey', 'doc_boudreaux'));
  }
});

test('the four of them can do it, one job each', () => {
  const { g, w } = friday();
  w.act('trey', 'tolliver', 'talk'); say(g, 'trey', 'Where is everybody?', "Don't let us keep you.");
  w.go('remy', 'magnolia_rest'); w.act('remy', 'beehives', 'take'); assert.deepEqual(has(g, 'beehive'), ['remy']);
  w.go('delphine', 'botanica_back'); w.act('delphine', 'work_table', 'use'); assert.deepEqual(has(g, 'bee_lure'), ['delphine']);
  w.go('remy', SQUARE); w.act('remy', 'reviewing_stand', 'use', 'beehive');
  w.go('delphine', SQUARE); w.act('delphine', 'reviewing_stand', 'use'); // tapping Use is enough, too
  assert.ok(g.party.flags.hive_set && g.party.flags.lure_set && sees(g, 'trey', 'stand_hive'));
  assert.deepEqual([has(g, 'beehive'), has(g, 'bee_lure')], [[], []]);
  chat(g, w); shoot(g, w); g.skipFilms();
  assert.deepEqual(TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes('running_photo')), ['maisie'], 'it is her picture until she pins it');
  for (const id of ['tolliver', 'pruitt', 'golf_cart', 'stand_hive']) assert.ok(!sees(g, 'trey', id), id);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    const x = playAct3(g, { until: 'run' });
    assert.ok(x.did('tolliver_ran') && g.party.board.deductions.includes('cannot_run'));
  });
}

test('only Remy lifts the hive, only Delphine mixes, only Trey can talk to him, only Maisie has the camera', () => {
  const { g, w } = friday(TOWNIE_IDS, READY);
  for (const t of ['remy', 'maisie', 'delphine']) { w.act(t, 'pruitt', 'talk'); assert.ok(!labels(g, t).includes('What are you using for sac-a-lait?'), t); g.as(t, EV.TALK_LEAVE); }
  for (const t of ['remy', 'trey', 'delphine']) { w.act(t, 'news_box', 'use'); assert.equal(g.view(t).talk, null, t); }
  Object.assign(g.party.flags, { hive_set: undefined, lure_set: undefined });
  for (const t of ['maisie', 'trey', 'delphine']) { w.go(t, 'magnolia_rest'); w.act(t, 'beehives', 'take'); }
  for (const t of ['maisie', 'trey', 'remy']) { w.go(t, 'botanica_back'); w.act(t, 'work_table', 'use'); }
  assert.deepEqual([has(g, 'beehive'), has(g, 'bee_lure')], [[], []]);
});

test('with something missing she says what, and nobody can pull the string', () => {
  for (const [flags, talking, asks] of [[{ lure_set: true }, true, 'What would make him hurry?'], [{ hive_set: true }, true, 'Why would bees go to him?'], [READY, false, "Pruitt's looking right at us."]]) {
    const { g, w } = friday(TOWNIE_IDS, flags);
    if (talking) chat(g, w);
    w.act('maisie', 'news_box', 'use');
    assert.deepEqual(labels(g, 'maisie'), [asks, 'Put the camera down.']);
    say(g, 'maisie', asks, 'Look again.');
  }
});

test('taking it early does not spend the frame, however often she nearly does', () => {
  const { g, w } = friday(TOWNIE_IDS, READY);
  chat(g, w); w.act('maisie', 'news_box', 'use');
  for (let i = 0; i < 4; i++) say(g, 'maisie', 'Pull the string.', 'Take it now!', 'Let the lid down.');
  assert.ok(!g.party.flags.tolliver_ran);
  say(g, 'maisie', 'Pull the string.', 'Take it now!', 'Wait for it.', 'Now!');
  assert.ok(g.party.flags.tolliver_ran);
});

test('if Trey wanders off with the bees out, she covers, and they go again at once', () => {
  const { g, w } = friday(TOWNIE_IDS, READY);
  for (let i = 0; i < 3; i++) {
    chat(g, w); w.act('maisie', 'news_box', 'use'); say(g, 'maisie', 'Pull the string.', 'Wait for it.');
    wander(g);
    assert.deepEqual(labels(g, 'maisie'), ["Pruitt's turning around!", 'Let the lid down.']);
    g.advance(10 * 60 * 1000); // nobody is counting
    say(g, 'maisie', "Pruitt's turning around!", 'Look again.', 'Put the camera down.');
    assert.ok(!g.party.flags.tolliver_ran && !g.party.townies.maisie.notes.includes('running_photo'));
  }
  w.act('trey', 'pruitt', 'talk'); assert.equal(node(g, 'trey'), 'friday_again'); g.as('trey', EV.TALK_LEAVE);
  chat(g, w); shoot(g, w); g.skipFilms();
  assert.ok(g.party.townies.maisie.notes.includes('running_photo'));
});

test('somebody can walk off with the hive or the jar, and there is still only one of each', () => {
  const { g, w } = friday();
  for (const [item, t, place, target, verb] of [['beehive', 'remy', 'magnolia_rest', 'beehives', 'take'], ['bee_lure', 'delphine', 'botanica_back', 'work_table', 'use']]) {
    w.go(t, place); w.act(t, target, verb);
    w.go('trey', place); assert.ok(g.as(t, EV.ITEM_GIVE, { townieId: 'trey', itemId: item }).ok);
    w.go('trey', 'cemetery');
    w.act(t, target, verb); w.act(t, target, verb);
    assert.deepEqual(has(g, item), [t], `the second ${item} replaces the first`);
    w.go('maisie', place); assert.ok(g.as(t, EV.ITEM_GIVE, { townieId: 'maisie', itemId: item }).ok);
    w.go('maisie', SQUARE); w.act('maisie', 'reviewing_stand', 'use'); w.act('maisie', 'reviewing_stand', 'use'); // Tuesday's tape first
    assert.deepEqual(has(g, item), [], 'anybody can put it there');
    w.act(t, target, verb); assert.deepEqual(has(g, item), [], 'and then nobody needs another');
  }
  assert.ok(g.party.flags.hive_set && g.party.flags.lure_set);
});

test('Trey or Maisie can drop out in the middle, and it still works', () => {
  for (const gone of ['trey', 'maisie']) {
    const { g, w } = friday(TOWNIE_IDS, READY);
    chat(g, w); w.act('maisie', 'news_box', 'use'); say(g, 'maisie', 'Pull the string.');
    g.engine.disconnect(g.party, g.tokens[gone]);
    if (gone === 'maisie') { g.as('maisie', EV.TALK_FLOOR); assert.ok(g.view('maisie').talk); }
    assert.equal(g.party.townies.trey.hold, 'driver', 'an empty chair keeps talking about fish');
    say(g, 'maisie', 'Wait for it.', 'Now!'); g.skipFilms();
    assert.ok(g.party.townies.maisie.notes.includes('running_photo'), gone);
  }
});

test('nobody is left talking to a man who has gone, and a save in the middle of the film loses nothing', () => {
  for (const talk of [rehearsal, driver, frame]) assert.ok(talk.while, talk.id);
  for (const id of ['tolliver', 'pruitt']) {
    const { g, w } = friday();
    w.act('remy', id, 'talk'); assert.ok(g.view('remy').talk);
    g.party.flags.tolliver_ran = true; g.engine.flush(g.party);
    assert.equal(g.view('remy').talk, null, id);
  }
  const { g, w } = friday(['trey', 'maisie'], READY);
  chat(g, w); shoot(g, w);
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  g.skipFilms();
  assert.ok(g.party.townies.maisie.notes.includes('running_photo'));
  assert.ok(!sees(g, 'trey', 'tolliver') && g.view('trey').talk === null);
  w.act('maisie', 'news_box', 'use'); assert.equal(g.view('maisie').talk, null, 'the camera is empty');
});

test('a party that only walks past him is not held up', () => {
  const { g, w } = friday(['trey']);
  assert.notEqual(g.view('trey').objective.id, 'rehearsal');
  const b = localGame(['trey']); b.as('trey', EV.PARTY_START); b.skipFilms();
  Object.assign(b.party, { act: 3 }); Object.assign(b.party.flags, { ...g.party.flags, rehearsal_seen: undefined }); b.party.visited = [SQUARE];
  assert.equal(b.view('trey').objective.id, 'rehearsal');
  guide(b).go('trey', SQUARE);
  assert.notEqual(b.view('trey').objective.id, 'rehearsal');
  assert.ok(!content.deductions.cannot_run.needed);
  w.act('trey', 'reviewing_stand', 'look');
  assert.ok(guide2(g).usable('running_photo') === false, 'and it has given nothing away');
});

test('the picture says what is in it, and nobody explains it', () => {
  const clue = content.clues.running_photo;
  assert.ok(clue.title.length < 28 && clue.act === 3);
  assert.doesNotMatch(clue.text, /\brun|sprint|limp|lame|pier|can walk/i);
  const words = JSON.stringify([rehearsal, driver, frame, film, clue]);
  assert.doesNotMatch(words, /garnet|second cane|taught|killed|murder|faking|pretend|wasn't really/i);
  assert.match(JSON.stringify(film), /Nobody else saw/);
  assert.match(JSON.stringify(film.beats.at(-1)), /limps/);
});

test('everything new has a painting, and everybody can be tapped', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const p of ['golf_cart', 'stand_hive']) { calls = 0; dark[p](brush(ctx), false); assert.equal(calls, 0); dark[p](brush(ctx), true); assert.ok(calls > 5, p); }
  for (const c of film.beats.flatMap((b) => b.cmds).filter((y) => y.op === 'card')) for (const t of [0, 1, 6]) { calls = 0; CARDS[c.art](brush(ctx), t); assert.ok(calls > 20, c.art); }
  const { npcs, hotspots, exits } = content.locations[SQUARE];
  const hive = hotspots.find((h) => h.id === 'stand_hive').rect;
  const landing = exits.find((e) => e.id === 'to_old_landing').rect;
  assert.ok(hive[0] + hive[2] < npcs.find((n) => n.id === 'tolliver').pos[0] - 21 && hive[0] > landing[0] + landing[2] / 2);
});
