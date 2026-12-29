// E2.11 Act 2, start to finish: by one to four players, with every answer to Tolliver, and after any amount of wrecking.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { playAct2, ACT1_ONLY } from './helpers/act2.js';
import { EV, OFFER_CHOICES, TOWNIE_IDS, VERBS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';

const LAST = content.talks.police_jury.nodes.how.choices.map((c) => c.label);
const WALKERS = content.votes.act2_walker.options.map((o) => o.id);

/** Swap in a saved party, the way a restarted server does. */
function restore(g, save) {
  Object.assign(g.party, hydrate(g.engine.content, save));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  return g;
}
/** Wednesday morning, with every Act 1 note in somebody's pocket. Act 1 is played once for each party size. */
const saves = {};
function wednesday(n, useContent) {
  const who = TOWNIE_IDS.slice(0, n);
  if (!saves[n]) {
    const g = localGame(who);
    playAct1(g, { until: 'gideon_met' });
    const w = guide(g);
    w.go('trey', 'old_landing'); w.act('trey', 'sarge', 'talk'); w.talkOut('trey');
    playAct1(g);
    saves[n] = serialize(g.party);
  }
  return restore(localGame(who, useContent), saves[n]);
}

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

const STATE = { take: 'taken', refuse: 'refused', wait: 'wait', confess: 'confessed' };
function checkOffers(g, plan) {
  for (const t of TOWNIE_IDS) {
    assert.equal(g.party.offers[t].state, STATE[plan[t]], `${t}: ${plan[t]}`);
    assert.equal(g.party.board.pins.some((p) => p.id === `offer_${t}`), plan[t] === 'confess', `${t}: only a confession is evidence`);
  }
  // Trey is the only one who can see the plate, so his silence is the only one that costs a card.
  assert.equal(g.party.board.deductions.includes('cold_supper'), plan.trey !== 'take');
}

test('answering Tolliver first thing on Wednesday, all four the same way, leaves the whole act playable', () => {
  for (const choice of OFFER_CHOICES) for (const n of [1, 2, 3, 4]) {
    const plan = Object.fromEntries(TOWNIE_IDS.map((t) => [t, choice]));
    const g = wednesday(n);
    playAct2(g, { offers: plan });
    checkOffers(g, plan);
  }
});

// Tolliver is kept waiting until Thursday, with only the four notes he pays for still off the board.
// Each party size gets 64 of the 256, and every answer from every townie turns up in each.
test('all 256 combinations of answers to Tolliver can be played to the end', () => {
  const waiting = [1, 2, 3, 4].map((n) => {
    const { party } = playAct2(wednesday(n), { until: 'ghost', offers: Object.fromEntries(TOWNIE_IDS.map((t) => [t, 'take'])) });
    party.offers = {};
    party.board.pins = party.board.pins.filter((p) => !Object.values(content.offers).some((o) => o.clue === p.id));
    return serialize(party);
  });
  for (let i = 0; i < 256; i++) {
    const digits = TOWNIE_IDS.map((t, k) => Math.floor(i / 4 ** k) % 4);
    const plan = Object.fromEntries(TOWNIE_IDS.map((t, k) => [t, OFFER_CHOICES[digits[k]]]));
    const size = digits.reduce((a, b) => a + b) % 4;
    const vote = WALKERS[digits[0]];
    const g = restore(localGame(TOWNIE_IDS.slice(0, size + 1)), waiting[size]);
    try { playAct2(g, { offers: plan, vote, last: LAST[digits[1]] }); checkOffers(g, plan); } catch (e) { e.message = `${JSON.stringify(plan)}: ${e.message}`; throw e; }
    assert.equal(g.party.flags.act2_walker_done, vote);
  }
});

function mulberry(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The Act 1 monkey, with Act 2's habits: it goes for anything marked "!", answers Tolliver, confesses, votes for
// anybody, and restarts the server.
function monkey(g, rand, steps) {
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const people = () => Object.values(g.party.players);
  for (let i = 0; i < steps; i++) {
    if (rand() < 0.003) restore(g, serialize(g.party));
    const p = pick(people());
    if (rand() < 0.02 && people().filter((x) => x.connected).length > 1 && p.connected) g.engine.disconnect(g.party, p.token);
    else if (!p.connected) { if (rand() < 0.3) g.engine.connect(g.party, p.token); continue; }
    if (!p.connected) continue;
    const v = g.engine.view(g.party, p.token);
    if (!v.targets) continue;
    const go = (e, x) => g.send(p.token, e, x);
    const clue = v.notes.length ? pick(v.notes).id : 'dry_wallet';
    const cards = [...v.board.pins, ...v.board.deductions, { id: 'x' }];
    const { items } = v.pockets;
    const fresh = v.targets.filter((x) => x.fresh);
    const nosy = () => fresh.length && go(EV.ACT, { targetId: pick(fresh).id, verb: pick(VERBS) });
    const moves = [
      nosy, nosy, nosy,
      () => v.targets.length && go(EV.ACT, { targetId: pick(v.targets).id, verb: pick(VERBS) }),
      () => v.targets.length && go(EV.ACT, { targetId: pick(v.targets).id, verb: pick(['use', 'talk']) }),
      () => v.targets.length && items.length && go(EV.ACT, { targetId: pick(v.targets).id, verb: 'use', itemId: pick(items) }),
      () => go(EV.EXIT_USE, { exitId: pick(v.exits).id }),
      () => go(EV.TRAVEL, { locationId: pick(v.visited) }),
      () => go(EV.MOVE_TO, { x: rand() * 1300, y: rand() * 360 }),
      () => go(EV.TOWNIE_TAKE, { townieId: pick(TOWNIE_IDS) }),
      () => go(EV.TOWNIE_FOLLOW, { townieId: pick(TOWNIE_IDS), follow: rand() < 0.5 }),
      () => items.length && go(EV.ITEM_GIVE, { townieId: pick(TOWNIE_IDS), itemId: pick(items) }),
      () => items.length > 1 && go(EV.ITEM_COMBINE, { a: pick(items), b: pick(items) }),
      () => go(EV.CLUE_PIN, { clueId: clue, via: pick(['hand', 'cb']) }),
      () => go(EV.BOARD_LINK, { a: pick(cards).id, b: pick(cards).id }),
      () => go(pick([EV.BOARD_SECOND, EV.BOARD_DROP])),
      () => go(EV.OFFER_CHOOSE, { choice: pick(OFFER_CHOICES) }),
      () => go(EV.SCRIPT_SKIP),
      () => v.vote && go(EV.VOTE_CAST, { option: pick(v.vote.options).id }),
      () => go(EV.VOTE_CLOSE),
      () => go(pick([EV.TALK_LEAVE, EV.TALK_FLOOR])),
      () => go(EV.TALK_PRESS),
      () => go(EV.TALK_PAGE, { dir: 1 }),
      () => go(EV.TALK_PRESENT, { id: pick([clue, pick(cards).id, ...items]) }),
    ];
    if (v.talk?.choices.length && rand() < 0.5) go(EV.TALK_CHOOSE, { index: pick(v.talk.choices).i });
    else pick(moves)();
    if (rand() < 0.7) g.advance(rand() * 5000);
    assert.ok(p.townieId === null || g.party.townies[p.townieId], 'player keeps a townie');
  }
  for (const p of people()) if (!p.connected) g.engine.connect(g.party, p.token);
  g.advance(60000);
}

const STOP = new Error('stop here');
/** Plays Act 2 and walks away after so many clicks, in the middle of whatever was going on. Returns the clicks used. */
function abandon(g, clicks, options) {
  const { as } = g;
  let used = 0;
  g.as = (...a) => { if (used >= clicks) throw STOP; used += 1; return as(...a); };
  try { playAct2(g, options); } catch (e) { if (e !== STOP) throw e; }
  g.as = as;
  return used;
}

test('no amount of random clicking can lock Act 2, or lose anything in it, from any click', () => {
  const RUNS = 72;
  const length = [1, 2, 3, 4].map((n) => abandon(wednesday(n), Infinity));
  const midway = new Set(); // scenes the monkey was dropped into
  const alone = new Set(); // what the monkey then did by itself
  // It only signs the agenda by itself if it is dropped close to the pencil. The first RUNS always happen, spread over the
  // whole act. If a scene is still missing, more follow, dropped into the gaps between them.
  const SCENES = ['ladder', 'cards', 'davit', 'safe', 'wendell', 'police_jury'];
  const FLAGS = ['village_rude', 'odalie_back', 'jury_signed', 'jury_lost'];
  const missing = () => !SCENES.every((s) => midway.has(s)) || !FLAGS.every((f) => alone.has(f));
  for (let seed = 1; seed <= RUNS || (missing() && seed <= RUNS * 6); seed++) {
    const rand = mulberry(seed);
    const offers = Object.fromEntries(TOWNIE_IDS.map((t) => [t, OFFER_CHOICES[Math.floor(rand() * 4)]]));
    const g = wednesday(1 + (seed % 4));
    const lap = Math.floor((seed - 1) / RUNS);
    const clicks = Math.floor((length[seed % 4] * (seed - lap * RUNS - lap / 6)) / RUNS);
    try {
      abandon(g, clicks, { offers });
      const before = new Set(Object.keys(g.party.flags));
      Object.values(g.party.talks).forEach((t) => midway.add(t.id));
      Object.values(g.party.townies).forEach((t) => t.hold && midway.add(t.hold));
      monkey(g, rand, 400);
      Object.keys(g.party.flags).filter((f) => !before.has(f)).forEach((f) => alone.add(f));
      playAct2(g, { offers });
    } catch (e) { e.message = `seed ${seed} after ${clicks} clicks: ${e.message}`; throw e; }
  }
  for (const scene of SCENES) assert.ok(midway.has(scene), `the monkey must be let loose in the middle of ${scene}`);
  for (const f of FLAGS) assert.ok(alone.has(f), `the monkey must reach ${f} by itself`);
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

/** The same game with one thing taken out: every effect and read that would hand it over. */
function without(key, id) {
  const strip = (o) => {
    if (Array.isArray(o)) return o.filter((e) => !(e?.op && e[key] === id)).map(strip);
    if (!o || typeof o !== 'object') return o;
    return Object.fromEntries(Object.entries(o).filter(([k, v]) => !(k === key && v === id && o.text)).map(([k, v]) => [k, strip(v)]));
  };
  const cut = Object.fromEntries(['talks', 'locations', 'scripts', 'votes'].map((part) => [part, strip(content[part])]));
  assert.ok(Object.keys(cut).some((part) => JSON.stringify(cut[part]) !== JSON.stringify(content[part])), `nothing hands out ${id}`);
  return { ...content, ...cut };
}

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
