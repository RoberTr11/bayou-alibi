// Shared by the random-clicking tests: saved mornings to start from, the monkey, and a game with one piece missing.
import assert from 'node:assert/strict';
import { localGame, content } from './local.js';
import { guide, playAct1 } from './act1.js';
import { playAct2 } from './act2.js';
import { EV, OFFER_CHOICES, TOWNIE_IDS, VERBS } from '../../shared/protocol.js';
import { hydrate, serialize } from '../../game/state.js';

/** Swap in a saved party, the way a restarted server does. */
export function restore(g, save) {
  Object.assign(g.party, hydrate(g.engine.content, save));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  return g;
}

/** Wednesday morning, with every Act 1 note in somebody's pocket. Act 1 is played once for each party size. */
const saves = {};
export function wednesday(n, useContent) {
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

export function mulberry(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The Act 1 monkey, with Act 2's habits: it goes for anything marked "!", answers Tolliver, confesses, votes for
// anybody, and restarts the server.
// Act 3 gives it `more` things to do, a choice it will `not` make, and a `look` at the party after every step.
export function monkey(g, rand, steps, { more = () => [], not = () => false, look } = {}) {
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
      () => v.exits.length && go(EV.EXIT_USE, { exitId: pick(v.exits).id }),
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
      ...more(v, go, pick),
    ];
    if (v.talk?.choices.length && rand() < 0.5) { const c = pick(v.talk.choices); if (!not(c)) go(EV.TALK_CHOOSE, { index: c.i }); }
    else pick(moves)();
    if (rand() < 0.7) g.advance(rand() * 5000);
    look?.(p, v);
    assert.ok(p.townieId === null || g.party.townies[p.townieId], 'player keeps a townie');
  }
  for (const p of people()) if (!p.connected) g.engine.connect(g.party, p.token);
  g.advance(60000);
}

const STOP = new Error('stop here');
/** Plays an act and walks away after so many clicks, in the middle of whatever was going on. Returns the clicks used.
 * `clicks` can also be a question to ask before every click: walk away as soon as it says yes. */
export function abandon(g, clicks, options, play = playAct2) {
  const { as } = g;
  let used = 0;
  g.as = (...a) => { if (typeof clicks === 'function' ? clicks() : used >= clicks) throw STOP; used += 1; return as(...a); };
  try { play(g, options); } catch (e) { if (e !== STOP) throw e; }
  g.as = as;
  return used;
}

/** The same game with one thing taken out: every effect and read that would hand it over. */
export function without(key, id) {
  const strip = (o) => {
    if (Array.isArray(o)) return o.filter((e) => !(e?.op && e[key] === id)).map(strip);
    if (!o || typeof o !== 'object') return o;
    return Object.fromEntries(Object.entries(o).filter(([k, v]) => !(k === key && v === id && o.text)).map(([k, v]) => [k, strip(v)]));
  };
  const cut = Object.fromEntries(['talks', 'locations', 'scripts', 'votes', 'river'].map((part) => [part, strip(content[part])]));
  assert.ok(Object.keys(cut).some((part) => JSON.stringify(cut[part]) !== JSON.stringify(content[part])), `nothing hands out ${id}`);
  return { ...content, ...cut };
}
