// E3.8 The Route Book: a drawer, a promise, and a testimony nobody wants to win. Three endings, and each is a whole scene.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { light_pole as pole } from '../public/js/art/scenesDark.js';
import { brush } from '../public/js/art/kit.js';

const { route_book: talk, sheriff: desk, zelda_lot: lot } = content.talks;
const { unsigned_form: form, route_book: book } = content.clues;
const film = content.scripts.tulsa;
const LAYERS = { josie_echo: 'bored', josie_hours: 'tired', josie_radios: 'radios', josie_ran: 'bored', josie_reasons: 'which' };
const SUMS = 'Somebody else did the sums. She carried her ones at the bottom.';
const ASK_HER = "Somebody has the number. You'd have to ask her for it.";
const MORE = "There's more, Sheriff.";
const node = (g, t) => g.view(t).talk?.key.split(':')[1];
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const knows = (g, id) => TOWNIE_IDS.filter((t) => g.party.townies[t].notes.includes(id));
const say = (g, t, ...all) => { for (const label of all) { const c = g.view(t).talk?.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}" at ${node(g, t)}`); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label); } };
const show = (g, t, id) => g.as(t, EV.TALK_PRESENT, { id }).hit;
const heard = (g, t) => (g.inbox[g.tokens[t]] ?? []).filter((m) => m.event === EV.SAY).map((m) => m.payload.text);
const ending = (g) => ['josie_called', 'josie_book'].filter((f) => g.party.flags[f]);
const give = (g, t, ...ids) => { for (const id of ids) (content.deductions[id] ? g.party.board.deductions : g.party.townies[t].notes).push(id); };

/** Friday, everywhere found. */
function friday(who = TOWNIE_IDS, flags = {}, act = 3) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, shard_1: true, boots_told: true, tray_seen: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true }, flags);
  g.party.visited = Object.keys(content.locations);
  return { g, w: guide(g) };
}
const zelda = (g, w, t) => { w.go(t, 'carnival_back'); w.act(t, 'zelda', 'talk'); say(g, t, "You've played this town before.", 'Did anybody leave with you?'); };
const office = (g, w, t) => { w.go(t, 'parish_jail'); w.act(t, 'sheriff_mouton', 'talk'); say(g, t, 'We came about Josie.'); };
/** In his office with the book read out, at whatever is left of his story. */
function read(who, ...notes) {
  const { g, w } = friday(who, { book_given: true });
  const [t] = who;
  give(g, t, 'route_book', ...notes);
  office(g, w, t); say(g, t, 'Go ahead, Sheriff.');
  assert.ok(show(g, t, 'route_book')); say(g, t, SUMS);
  return { g, w, t };
}

test('the form: Maisie, his drawer, and somebody on the phone', () => {
  const { g, w } = friday(['maisie', 'trey']);
  for (const t of ['maisie', 'trey']) w.go(t, 'parish_jail');
  w.act('maisie', 'desk_drawer', 'use'); assert.match(heard(g, 'maisie').at(-1), /sticks/);
  w.act('maisie', 'payphone', 'use'); w.act('trey', 'desk_drawer', 'use'); assert.match(heard(g, 'trey').at(-1), /Maisie/);
  assert.deepEqual(knows(g, 'unsigned_form'), []);
  w.act('trey', 'payphone', 'use'); w.act('maisie', 'desk_drawer', 'use');
  assert.deepEqual(knows(g, 'unsigned_form'), ['maisie']);
  assert.ok(!heard(g, 'trey').some((l) => /one that isn't/.test(l)), 'and it was whispered');
  const early = friday(['maisie'], {}, 2); early.w.go('maisie', 'parish_jail');
  assert.ok(!early.g.view('maisie').targets.some((x) => x.id === 'desk_drawer'), 'not before Friday');
});

test('Zelda gives it up for more than one reason, or for the form, and for nothing less', () => {
  for (const [id, to] of [['josie_reasons', 'more'], ['unsigned_form', 'paper']]) for (const first of [null, 'zelda_quiet', 'josie_hours']) {
    const { g, w } = friday(['delphine', 'remy']);
    w.go('remy', 'carnival_back');
    give(g, 'delphine', id, ...(first ? [first] : []));
    zelda(g, w, 'delphine');
    if (first) { assert.ok(show(g, 'delphine', first)); assert.ok(!g.party.flags.book_given); }
    assert.ok(show(g, 'delphine', id)); assert.equal(node(g, 'delphine'), to);
    say(g, 'delphine', 'You knew her.', 'Is she all right?'); assert.match(g.view('delphine').talk.text, /if he asks me for the number/);
    for (const t of ['delphine', 'remy']) assert.ok(knows(g, 'route_book').includes(t), 'everybody standing there');
  }
  const { g, w } = friday(['trey']);
  for (const id of ['josie_echo', 'josie_hours', 'josie_radios', 'josie_ran']) { give(g, 'trey', id); zelda(g, w, 'trey'); assert.ok(show(g, 'trey', id)); assert.equal(node(g, 'trey'), 'one'); say(g, 'trey', "We'll keep looking."); }
  assert.ok(!g.party.flags.book_given);
  const early = friday(['trey'], {}, 2); early.w.go('trey', 'carnival_back'); early.w.act('trey', 'zelda', 'talk'); say(early.g, 'trey', "You've played this town before.");
  assert.ok(!labels(early.g, 'trey').includes('Did anybody leave with you?'));
});

test('whoever missed the book can see it again', () => {
  const { g, w } = friday(['maisie'], { book_given: true });
  w.go('maisie', 'carnival_back'); w.act('maisie', 'zelda', 'talk'); say(g, 'maisie', "You've played this town before.", 'Could we see the book again?');
  assert.ok(knows(g, 'route_book').includes('maisie'));
});

test('ending one: the form, and the call', () => {
  const { g, w, t } = read(['trey', 'maisie'], 'unsigned_form');
  assert.deepEqual(ending(g), ['josie_book']);
  say(g, t, 'Go on, Sheriff.'); g.as(t, EV.TALK_PAGE, { dir: 1 });
  assert.ok(show(g, t, 'unsigned_form')); assert.equal(node(g, t), 'form');
  say(g, t, 'Wait.', 'How long before she left?', 'Wait.', "She's a nurse.", ASK_HER);
  assert.equal(g.party.cutscene.id, 'tulsa'); assert.equal(g.view(t).talk, null);
  g.skipFilms(); assert.deepEqual(ending(g), ['josie_called']);
  w.act(t, 'sheriff_mouton', 'talk'); assert.equal(node(g, t), 'called'); say(g, t, 'Goodbye, Sheriff.');
  w.act(t, 'desk_drawer', 'look'); assert.match(heard(g, t).at(-1), /name on the line/);
  w.go(t, 'carnival_back'); w.act(t, 'zelda', 'talk'); assert.equal(node(g, t), 'he_asked');
});

test('ending two: the book and not the form. It stops kindly, and they can come back with the rest', () => {
  for (const note of [null, ...Object.keys(LAYERS)]) {
    const { g, w, t } = read(['trey'], ...(note ? [note] : []));
    if (note) { say(g, t, 'Go on, Sheriff.'); assert.ok(show(g, t, note)); assert.equal(node(g, t), LAYERS[note]); }
    say(g, t, 'Did she ever come to you?', "We don't know, Sheriff.", 'Yes, sir. She was.');
    assert.equal(g.view(t).talk, null); assert.deepEqual(ending(g), ['josie_book']);
    give(g, t, 'unsigned_form'); office(g, w, t); assert.equal(node(g, t), 'open_again');
    say(g, t, 'Did she ever come to you?'); assert.ok(show(g, t, 'unsigned_form')); assert.equal(node(g, t), 'form');
  }
});

test('ending three: nobody asked him, and nothing nags', () => {
  const { g, w } = friday(['trey']);
  w.go('trey', 'parish_jail'); w.act('trey', 'sheriff_mouton', 'talk');
  assert.deepEqual(labels(g, 'trey'), ['Goodbye.']); assert.deepEqual(ending(g), []);
  assert.doesNotMatch(JSON.stringify(content.objectives.map((o) => [o.if ?? 0, o.done])), /josie|book_|form_/);
});

test('every layer lands, he has an answer for each, and the form works with none of them', () => {
  const { g, t } = read(['trey'], ...Object.keys(LAYERS), 'unsigned_form');
  say(g, t, 'Go on, Sheriff.');
  for (const [id, to] of Object.entries(LAYERS)) { assert.ok(show(g, t, id)); assert.equal(node(g, t), to); say(g, t, MORE); assert.equal(node(g, t), 'rest'); }
  assert.ok(show(g, t, 'unsigned_form')); assert.equal(node(g, t), 'a_school'); say(g, t, 'Put it down in front of him.'); assert.equal(node(g, t), 'form');
});

test('the form first: he turns it over until he knows where she went', () => {
  const { g, w } = friday(['maisie'], { form_found: true });
  give(g, 'maisie', 'unsigned_form'); office(g, w, 'maisie'); say(g, 'maisie', 'Go ahead, Sheriff.');
  for (let i = 0; i < 3; i++) { assert.ok(show(g, 'maisie', 'unsigned_form')); assert.equal(node(g, 'maisie'), 'face_down'); say(g, 'maisie', 'Go on, Sheriff.'); for (let j = 0; j <= i; j++) g.as('maisie', EV.TALK_PAGE, { dir: 1 }); }
  assert.ok(!g.party.flags.form_shown); assert.deepEqual(ending(g), []);
});

test('losing his patience costs nothing', () => {
  const { g, w, t } = read(['trey'], 'zelda_quiet', 'unsigned_form');
  say(g, t, 'Go on, Sheriff.');
  for (let i = 0; i < 4; i++) assert.equal(show(g, t, 'zelda_quiet'), false);
  assert.equal(node(g, t), 'asked_out'); say(g, t, 'Go, and pull the door to.');
  office(g, w, t); say(g, t, 'Can we go on?'); assert.equal(node(g, t), 'rest');
  const b = friday(['trey'], { book_given: true }); give(b.g, 'trey', 'zelda_quiet', 'route_book'); office(b.g, b.w, 'trey'); say(b.g, 'trey', 'Go ahead, Sheriff.');
  for (let i = 0; i < 4; i++) show(b.g, 'trey', 'zelda_quiet');
  say(b.g, 'trey', 'Go, and pull the door to.'); office(b.g, b.w, 'trey'); say(b.g, 'trey', 'Go ahead, Sheriff.'); assert.ok(show(b.g, 'trey', 'route_book'));
});

test('walking out after the form, a dropped player, or a save: he is still waiting to ask', () => {
  const { g, w, t } = read(['trey', 'remy'], 'unsigned_form');
  say(g, t, 'Did she ever come to you?'); show(g, t, 'unsigned_form'); g.as(t, EV.TALK_LEAVE);
  g.engine.disconnect(g.party, g.tokens.trey);
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  g.engine.connect(g.party, g.tokens.remy);
  office(g, w, 'remy'); assert.equal(node(g, 'remy'), 'living_again');
  say(g, 'remy', 'Yes, sir.', ASK_HER); g.skipFilms(); assert.deepEqual(ending(g), ['josie_called']);
});

test('her words are the ones in the design, and nobody can skip them for somebody else', () => {
  const said = film.beats.flatMap((b) => b.cmds).filter((c) => c.op === 'say').map((c) => c.text);
  assert.deepEqual(said, [
    '"Uncle Del. Everybody always wants the one reason. It wasn\'t one. I was seventeen, and I was tired, and I asked you, and a truck was leaving."',
    '"I\'m all right. I\'ve been all right a good while. Look after your town."',
  ]);
  assert.ok(film.beats.find((b) => b.cmds.some((c) => c.name === 'Josie')).keep);
});

test('nobody wins, Armand is nobody\'s villain, and the root beers come back once, for those who saw them', () => {
  const all = JSON.stringify([talk, desk.nodes.called, desk.nodes.called_tailgate, lot, film]);
  assert.doesNotMatch(all, /knew it|told you so|your fault|we were right|should have signed|ashamed/i);
  assert.doesNotMatch(all, /\bhit\b|\bbeat her|bruise|belt|monster/i);
  assert.doesNotMatch(JSON.stringify(talk), /tailgate|root beer|taxes|forty dollars|wreck|thirteen years tonight/i);
  assert.equal(all.match(/root beer/g).length, 1);
  for (const tailgate_sat of [true, undefined]) {
    const { g, w } = friday(['trey'], { josie_called: true, tailgate_sat });
    w.go('trey', 'parish_jail'); w.act('trey', 'sheriff_mouton', 'talk');
    assert.equal(/root beer/.test(g.view('trey').talk.text), Boolean(tailgate_sat));
  }
  for (const c of [form, book]) assert.ok(c.title.length < 28 && c.act === 3);
  assert.doesNotMatch(JSON.stringify([form, book]), /because|asked|refused|nurse|living|hayes/i);
});

test('the film cards and the light pole have paintings', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const b of film.beats) { calls = 0; CARDS[b.cmds[0].art](brush(ctx), 2); assert.ok(calls > 20, b.cmds[0].art); }
  calls = 0; pole(brush(ctx), false); assert.equal(calls, 0); pole(brush(ctx), true); assert.ok(calls > 5);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can do it from the start of the game`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct3(g, { until: 'book' });
    assert.deepEqual(ending(g), ['josie_called']);
  });
}
