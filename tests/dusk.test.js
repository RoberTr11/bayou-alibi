// E3.13 Dusk: the walk home, the parade, the reading, Percy's goodbye, what became of everybody, and the end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct3 } from './helpers/act3.js';
import { offers, restart, won } from './helpers/trial.js';
import { guide } from './helpers/act1.js';
import { passes } from '../game/effects.js';
import { EV, ERR, LIMITS, TOWNIE_IDS } from '../shared/protocol.js';
import { CARDS } from '../public/js/art/cards.js';
import * as free from '../public/js/art/scenesFree.js';
import { brush } from '../public/js/art/kit.js';

const DUSK = 'founders_dusk';
const HOME = 'dixie_drive_in';
const TIERS = { all: { won_silver: true, won_gold: true, page_found: true, register_open: true }, some: { won_silver: true, page_found: true }, none: {} };
const JOSIE = { called: { josie_called: true }, book: { josie_book: true, book_given: true }, neither: {} };
const SEATS = ['trey', 'maisie', 'remy', 'delphine'];
const GOODBYE = ['his_name', 'the_question', 'other_side', 'papers_to_grade', 'homework'];
const WENT = { all: ['his_name', 'the_question', 'other_side'], some: ['his_name', 'the_question', 'papers_to_grade'], none: ['homework'] };
const MINE = ['walk_back', 'slow_parade', 'page_one', 'wrong_box', 'the_names', 'church_at_ten', 'shoebox', ...GOODBYE, 'sealed', 'epilogue'];
const ITS_HIS = "It's his. It ought to go home with you.";
const beatsOf = (g, t) => g.got(g.tokens[t], EV.BEAT);
const films = (g, t) => [...new Set(beatsOf(g, t).map((b) => b.scriptId))].filter((s) => MINE.includes(s));
const heard = (g, t, only) => beatsOf(g, t).filter((b) => !only || only.includes(b.scriptId)).flatMap((b) => b.cmds.map((c) => c.text ?? '')).join('\n');

/** On the sand, with Tolliver in the back of the cruiser. */
function sand(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who); const t = who[0];
  g.as(t, EV.PARTY_START); g.skipFilms();
  g.as(t, EV.DEBUG_JUMP, { act: 3, locationId: 'freedmens_bar', flags: { hired: true, gideon_met: true, act1_cane_done: 'sarge', act2_walker_done: 'tolliver', act2_walker_tolliver: true, jury_signed: true, jury_lost: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, on_bar: true, pruitt_sat: true, week_said: true, arrested: true, claire_met: true, ...flags } });
  g.party.townies.trey.inventory.push('percy_cards');
  return { g, w: guide(g), t };
}
const say = ({ g, t }, label) => { const c = g.view(t).talk.choices.find((y) => y.label === label); assert.ok(c, label); assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok); };
const STEPS = [
  (x) => x.w.act(x.t, 'the_tug', 'use'),
  (x) => x.w.act(x.t, 'sheriff_mouton', 'talk'),
  (x) => x.w.act(x.t, 'mayor', 'talk'),
  (x) => { x.w.act(x.t, 'claire', 'talk'); if (x.g.party.talks[DUSK].node === 'stranger') say(x, "We're sorry about your brother."); say(x, ITS_HIS); },
];
/** Does the first `n` things there are to do, with `film` in between to sit through whatever starts. */
function upTo(x, n, film = () => x.g.skipFilms()) { for (const step of STEPS.slice(0, n)) { step(x); film(); } return x; }
/** Nobody touches a thing, so everybody hears all of it. */
const sit = (x) => upTo(x, 4, () => x.g.advance(30 * 60000));
const over = (g) => {
  assert.ok(g.party.flags.episode_over); assert.equal(g.party.cutscene, null); assert.deepEqual(g.party.queue, []); assert.deepEqual(g.party.talks, {});
  for (const id of TOWNIE_IDS) { assert.equal(g.party.townies[id].locationId, HOME, id); assert.ok(!g.party.townies[id].inventory.includes('percy_cards')); }
};

for (const n of [1, 2, 3, 4]) for (const [tier, flags] of Object.entries(TIERS)) for (const [after, josie] of Object.entries(JOSIE)) {
  test(`${n} playing, ${tier} of it found, Josie: ${after}, to the last card`, () => {
    const who = SEATS.slice(0, n); const x = sand(who, { ...flags, ...josie }); const { g, t } = x; const before = won(g);
    const goals = []; upTo(x, 4, () => { g.advance(30 * 60000); goals.push(g.view(t).objective?.id); });
    assert.deepEqual(goals.slice(0, 3), ['parade', 'reading', 'shoebox']); over(g);
    assert.deepEqual(won(g), before, 'the result was settled at the trial');
    const want = ['walk_back', 'slow_parade', 'wrong_box', flags.register_open ? 'the_names' : 'church_at_ten', 'shoebox', ...WENT[tier], 'sealed', 'epilogue'];
    for (const p of who) {
      assert.deepEqual(films(g, p), want, p); const text = heard(g, p);
      assert.equal(/It is not heavy at all/.test(text), after === 'called'); assert.equal(/gets to September by Labor Day/.test(text), after === 'book'); assert.equal(/a postcard comes to the jail/.test(text), after === 'neither');
      assert.equal(/There were two/.test(text), tier === 'all'); assert.equal(/papers to grade/.test(text), tier === 'some'); assert.equal(/It's homework|'It's homework/.test(text), tier === 'none');
      assert.match(text, /the R falls off the Gem/);
      const sent = JSON.stringify([g.view(p), beatsOf(g, p)]); assert.doesNotMatch(sent, /won_|\bgold_|\bsilver\b|bronze_|byFlag|_end\b/i);
    }
    const { ending } = g.view(t); const mine = content.game.ending.find((e) => (tier === 'all' ? e.if?.flag === 'won_gold' : tier === 'some' ? e.if?.flag === 'won_silver' : !e.if));
    assert.deepEqual(Object.keys(ending).sort(), ['found', 'text', 'title', 'total']); assert.equal(ending.text, mine.text);
    for (const e of content.game.ending) if (e !== mine) assert.ok(!JSON.stringify(g.view(t)).includes(e.text));
  });
}

test('told or not, seen the tape or not, box read or not, page and register found or not: it always gets there, and each of them shows', () => {
  const five = ['percy_told', 'mayor_told', 'register_open', 'page_found', 'quiz_shown'];
  for (const [tier, base] of [['all', { won_silver: true, won_gold: true }], ['some', { won_silver: true }], ['none', {}]]) for (let i = 0; i < 32; i++) {
    const f = Object.fromEntries(five.map((k, j) => [k, Boolean(i & (1 << j))])); const x = sand(['maisie', 'delphine'], { ...base, ...f });
    sit(x); over(x.g); const text = heard(x.g, 'maisie'); const hers = heard(x.g, 'delphine'); const at = JSON.stringify([tier, f]);
    assert.equal(films(x.g, 'maisie').includes('page_one'), f.mayor_told, at); assert.equal(/one's for Monday/.test(text), f.mayor_told, at); assert.equal(/In October a clerk/.test(text), !f.mayor_told, at);
    assert.equal(films(x.g, 'maisie').includes('the_names'), f.register_open, at);
    assert.equal(/Her name's Claire\. I should have said/.test(text), !f.percy_told, at); assert.equal(/I've had several goes at it/.test(hers), f.percy_told, at);
    assert.equal(/He let it go four rings/.test(text), tier !== 'none' || f.percy_told, `rings: ${at}`); assert.equal(/He doesn't remember all of it/.test(text), tier === 'none' && !f.percy_told, `the truth: ${at}`);
    if (tier === 'none') assert.equal(/start with the spelling/.test(text), !f.page_found, at); else assert.equal(/It's the one from the tape/.test(text), f.quiz_shown, at);
  }
});

test('one player skipping never takes any of the goodbye from anybody else', () => {
  for (const id of GOODBYE) for (const b of content.scripts[id].beats) assert.ok(b.keep, id);
  assert.ok(content.scripts.shoebox.beats.every((b) => b.keep));
  for (const [tier, flags] of Object.entries(TIERS)) for (const n of [2, 3, 4]) {
    const who = SEATS.slice(0, n); const x = upTo(sand(who, flags), 3); STEPS[3](x); const { g } = x; const [slow, ...rest] = who; let seen = 0;
    while (['shoebox', ...GOODBYE].includes(g.party.cutscene.id)) {
      const { id, beat } = g.party.cutscene; for (let i = 0; i < 5; i++) for (const p of rest) g.send(g.tokens[p], EV.SCRIPT_SKIP);
      assert.deepEqual([g.party.cutscene.id, g.party.cutscene.beat], [id, beat], tier); seen += 1;
      g.send(g.tokens[slow], EV.SCRIPT_DONE, { scriptId: id, beat });
    }
    assert.equal(seen, 2 + WENT[tier].reduce((sum, id) => sum + content.scripts[id].beats.length, 0)); assert.equal(g.party.cutscene.id, 'sealed');
  }
});

test('the clock never cuts off a line, and every silence is inside the beat it follows', () => {
  const lengths = (c) => [c.text, ...Object.values(c.options ?? {})].flatMap((y) => (y && typeof y === 'object' ? Object.values(y) : [y ?? ''])).map((s) => s.length);
  for (const id of MINE) for (const [i, b] of content.scripts[id].beats.entries()) {
    const ms = b.cmds.reduce((sum, c) => sum + (c.ms ?? (c.op === 'say' ? 2400 + 70 * Math.max(...lengths(c)) : c.op === 'caption' ? 1400 + 62 * Math.max(...lengths(c)) : 0)), 0);
    assert.ok(ms < LIMITS.BEAT_TIMEOUT_MS - 4000, `${id} ${i}: ${ms}`);
    if (b.cmds.some((c) => c.op === 'wait') && id !== 'epilogue') assert.ok(b.keep, `${id} ${i}`);
    assert.ok(b.cmds[0].op !== 'wait', `${id} ${i}`);
  }
});

test('a restart on any beat of it strands nobody, and nothing happens twice', () => {
  for (const flags of Object.values(TIERS)) for (const josie of Object.values(JOSIE)) {
    const who = ['trey', 'delphine']; const x = sand(who, { ...flags, ...josie, mayor_told: true }); const { g } = x; const order = [];
    upTo(x, 4, () => { for (let i = 0; i < 60 && g.party.cutscene; i++) { restart(g); const { id, beat } = g.party.cutscene; order.push(`${id} ${beat}`); for (const p of who) g.send(g.tokens[p], EV.SCRIPT_DONE, { scriptId: id, beat }); } });
    over(g); assert.equal(new Set(order).size, order.length, 'no beat came round again');
    restart(g); over(g); assert.ok(g.view('trey').ending);
  }
});

test('a dropped player, or all of them, strands nobody', () => {
  for (let step = 0; step < 4; step++) {
    let x = upTo(sand(['remy', 'delphine', 'maisie']), step); STEPS[step](x); // one of them drops in the middle of the film
    x.g.engine.disconnect(x.g.party, x.g.tokens.delphine); x.g.advance(30 * 60000); assert.equal(x.g.party.cutscene, null);
    x.g.engine.connect(x.g.party, x.g.tokens.delphine); for (const next of STEPS.slice(step + 1)) { next(x); x.g.skipFilms(); } over(x.g);
    x = upTo(sand(['remy', 'maisie']), step); STEPS[step](x); // everybody does
    for (const p of ['remy', 'maisie']) x.g.engine.disconnect(x.g.party, x.g.tokens[p]);
    x.g.advance(30 * 60000); x.g.engine.connect(x.g.party, x.g.tokens.maisie); x.t = 'maisie'; x.g.skipFilms();
    for (const next of STEPS.slice(step + 1)) { next(x); x.g.skipFilms(); } over(x.g);
  }
  const x = upTo(sand(['remy', 'maisie'], { claire_met: false }), 3); x.w.act('remy', 'claire', 'talk'); x.g.engine.disconnect(x.g.party, x.g.tokens.remy); // whoever has the floor
  x.t = 'maisie'; if (!x.g.party.talks[DUSK]) x.w.act('maisie', 'claire', 'talk');
  assert.equal(x.g.party.talks[DUSK].floor, 'maisie'); say(x, "We're sorry about your brother."); say(x, ITS_HIS); x.g.skipFilms(); over(x.g);
});

test('she can be asked to wait, and a restart in the middle of asking is all right', () => {
  const x = upTo(sand(['trey', 'remy'], { claire_met: false }), 3); const { g, w, t } = x;
  w.act(t, 'claire', 'talk'); assert.equal(g.party.talks[DUSK].node, 'stranger'); say(x, "We're sorry about your brother."); say(x, 'In a minute.');
  assert.deepEqual(g.party.talks, {}); assert.ok(!g.party.flags.box_given); assert.ok(g.party.townies.trey.inventory.includes('percy_cards'));
  w.act(t, 'claire', 'talk'); restart(g); assert.equal(g.party.flags.box_given, undefined); STEPS[3](x); g.skipFilms(); over(g);
  const y = sand(['trey'], { claire_met: false, quiz_shown: true }); upTo(y, 3); y.w.act('trey', 'claire', 'talk'); assert.equal(y.g.party.talks[DUSK].node, 'box', 'she played them the tape');
});

test('two people at once do not start a film twice', () => {
  const x = sand(['trey', 'maisie']); const { g } = x; const ids = ['the_tug', 'sheriff_mouton', 'mayor'];
  ids.forEach((targetId, i) => { STEPS[i](x); const now = g.party.cutscene.id; for (const p of ['maisie', 'trey']) g.as(p, EV.ACT, { targetId, verb: i ? 'talk' : 'use' }); assert.equal(g.party.cutscene.id, now); assert.deepEqual(g.party.queue, []); g.skipFilms(); });
  STEPS[3](x); g.as('maisie', EV.ACT, { targetId: 'claire', verb: 'talk' }); assert.deepEqual(g.party.queue, []); g.skipFilms(); over(g);
  const beats = beatsOf(g, 'trey').filter((b) => MINE.includes(b.scriptId)).map((b) => `${b.scriptId} ${b.beat}`); assert.equal(new Set(beats).size, beats.length);
});

test('they are gathered in one place at a time, all the way home', () => {
  const x = sand(['maisie', 'remy']); const { g, t } = x; g.party.visited = Object.keys(content.locations);
  const gathering = () => Object.values(content.locations).filter((l) => l.gathers && passes(g.party, 'remy', l.gathers.if)).map((l) => l.id);
  const all = (id) => { assert.deepEqual(gathering(), [id]); for (const y of TOWNIE_IDS) assert.equal(g.party.townies[y].locationId, id); for (const to of ['town_square', 'freedmens_bar', DUSK, HOME].filter((l) => l !== id)) assert.equal(g.as(t, EV.TRAVEL, { locationId: to }).code, ERR.LOCKED, to); };
  all('freedmens_bar'); STEPS.forEach((step, i) => { step(x); g.skipFilms(); all(i < 3 ? DUSK : HOME); });
  assert.notEqual(g.as(t, EV.ACT, { targetId: content.locations[HOME].exits[0].id, verb: 'use' })?.ok && g.party.townies[t].locationId, 'town_square');
});

test('nobody but Delphine sees Percy, and he is gone afterwards for her as well', () => {
  const x = upTo(sand(['trey', 'delphine'], TIERS.all), 1); const { g } = x; const has = (p, id = 'green_ghost') => g.view(p).targets.some((y) => y.id === id);
  assert.deepEqual([has('trey'), has('delphine')], [false, true]);
  for (const step of STEPS.slice(1)) { step(x); g.advance(30 * 60000); }
  assert.doesNotMatch(heard(g, 'trey', GOODBYE), /says Percy|he says, to|Percy clears/); assert.match(heard(g, 'delphine', GOODBYE), /says Percy/);
  assert.deepEqual([has('delphine'), has('delphine', 'claire')], [false, false]);
  assert.match(heard(g, 'trey', ['other_side']), /Vermont was its own country for fourteen years/); assert.match(heard(g, 'trey', ['other_side']), /Claire laughs/);
});

test('each of them answers for themselves, and nobody else is told it was them', () => {
  const LINE = { remy: /"1841," you say\. "It's on the sign/, maisie: /"1841," you say\. "The paper's/, trey: /"1867," you say/, delphine: /Longer ago than anybody wrote down," you say/ };
  const { g } = sit(sand(SEATS, TIERS.some));
  for (const p of SEATS) for (const [who, re] of Object.entries(LINE)) assert.equal(re.test(heard(g, p, ['the_question'])), who === p, `${p} hears ${who}`);
  const solo = sit(sand(['maisie'], TIERS.some)).g; assert.match(heard(solo, 'maisie'), /"1867," says Trey/); assert.match(heard(solo, 'maisie'), /says Remy\. "It's on the sign/);
});

test('what they took from Tolliver has a card of its own', () => {
  const TOOK = { remy: /eleven dollars at a time/, maisie: /asks? whose idea it was/, trey: /deed for a dollar/, delphine: /for a bookmark/ };
  for (const taken of [[], ...TOWNIE_IDS.map((y) => [y]), TOWNIE_IDS]) {
    const x = sand(['trey', 'remy']); offers(x.g, taken); sit(x); over(x.g);
    for (const p of ['trey', 'remy']) for (const y of TOWNIE_IDS) assert.equal(TOOK[y].test(heard(x.g, p, ['epilogue'])), taken.includes(y), `${y}: ${taken}`);
  }
});

test('everybody at sunset has something to say, before and after', () => {
  const x = upTo(sand(['trey'], { josie_called: true }), 1); const { g } = x; const skip = ['sheriff_mouton', 'mayor', 'claire'];
  const chat = () => { for (const { id } of g.view('trey').targets) for (const verb of ['look', 'talk', 'use']) if (verb === 'look' || !skip.includes(id)) g.as('trey', EV.ACT, { targetId: id, verb }); g.advance(60000); assert.equal(g.party.cutscene, null); assert.deepEqual(g.party.talks, {}); };
  const ids = () => g.view('trey').targets.map((y) => y.id);
  chat(); assert.ok(ids().includes('gideon') && ids().includes('oak_blank') && !ids().includes('gideon_cart') && !ids().includes('odile_plaque'));
  STEPS[1](x); g.skipFilms(); chat(); assert.ok(!ids().includes('gideon') && ids().includes('gideon_cart') && !ids().includes('golf_cart'));
  STEPS[2](x); g.skipFilms(); chat(); assert.ok(ids().includes('odile_plaque') && !ids().includes('oak_blank'));
  for (const gone of ['tolliver', 'pruitt', 'bandstand', 'reviewing_stand', 'news_box']) assert.ok(!ids().includes(gone), gone);
});

test('an old save from the end of Episode 2 keeps the ending it had, and its doors', () => {
  const g = localGame(['trey']); g.as('trey', EV.PARTY_START); g.skipFilms(); g.party.act = 2; g.party.flags.episode_over = true; restart(g);
  assert.equal(g.view('trey').ending.title, 'End of Episode 2'); assert.ok(!passes(g.party, 'trey', content.locations[HOME].gathers.if));
  g.party.act = 3; delete g.party.flags.episode_over; assert.equal(g.view('trey').ending, null);
});

test('the place, the props and every card have paintings, and nobody congratulates anybody', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  const used = new Set(MINE.flatMap((s) => content.scripts[s].beats.flatMap((b) => b.cmds.filter((c) => c.op === 'card').map((c) => c.art))));
  for (const id of used) for (const t of [0, 1.3, 9]) { calls = 0; CARDS[id](brush(ctx), t); assert.ok(calls > 15, id); }
  calls = 0; free[DUSK](brush(ctx), 960); assert.ok(calls > 100);
  for (const key of ['gideon_drives', 'odile_plaque', 'time_capsule']) { calls = 0; free[key](brush(ctx), false); assert.equal(calls, 0); free[key](brush(ctx), true); assert.ok(calls > 3, key); }
  assert.doesNotMatch(JSON.stringify([MINE.map((s) => content.scripts[s]), content.locations[DUSK], content.game.ending]), /you win|well done|congratul|best ending|\btier\b/i);
});

for (const n of [1, 4]) test(`${n} playing: from the first night to the last card`, () => {
  const g = localGame(SEATS.slice(0, n)); playAct3(g);
  assert.ok(g.party.flags.episode_over); assert.deepEqual(won(g), ['won_silver', 'won_gold']); assert.equal(g.view(SEATS[0]).ending.title, 'The End');
});
