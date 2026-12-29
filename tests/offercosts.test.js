// What the Offers cost: from Thursday night the town shows what each townie told Tolliver, and never says so.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { COST_AT, SHOWS, costLine } from './helpers/act2scenes.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { condContext } from '../game/effects.js';
import { publicContent } from '../game/content.js';
import * as dark from '../public/js/art/scenesDark.js';
import { brush } from '../public/js/art/kit.js';

const PLACES = [...new Set(Object.values(COST_AT).map(([p]) => p))];
const STATES = ['taken', 'refused', 'confessed', 'wait', undefined];
const setOffer = (g, t, state) => { if (state) g.party.offers[t] = { state, clue: content.offers[t].clue }; else delete g.party.offers[t]; };

/** Act 2, everybody in the Square, every place found. */
function town({ who = TOWNIE_IDS, signed = true, offers = {} } = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  if (signed) g.party.flags.jury_signed = true;
  g.party.visited.push(...new Set(['town_square', ...PLACES]));
  for (const t of TOWNIE_IDS) setOffer(g, t, t in offers ? offers[t] : 'refused');
  return { g, w: guide(g) };
}
const token = (g, t) => Object.values(g.party.players).find((p) => p.townieId === t && p.connected).token;
const look = (g, w, looker, [place, id]) => { w.go(looker, place); w.act(looker, id, 'look'); return g.got(token(g, looker), EV.SAY).at(-1).text; };

test('from Thursday night every answer shows, to anybody who looks', () => {
  for (const state of STATES) {
    const { g, w } = town({ offers: Object.fromEntries(TOWNIE_IDS.map((t) => [t, state])) });
    for (const t of TOWNIE_IDS) for (const looker of TOWNIE_IDS) {
      assert.equal(look(g, w, looker, COST_AT[t]), costLine(content, t, state, looker), `${looker} looks at what ${t} said: ${state}`);
    }
  }
});

test('each townie\'s answer moves only their own corner of town', () => {
  for (const t of TOWNIE_IDS) for (const state of ['taken', 'refused']) {
    const { g, w } = town({ offers: { remy: undefined, maisie: undefined, trey: undefined, delphine: undefined, [t]: state } });
    for (const other of TOWNIE_IDS) assert.equal(look(g, w, 'maisie', COST_AT[other]), costLine(content, other, other === t ? state : undefined, 'maisie'), `${t} ${state}, ${other}`);
  }
});

test('before anybody signs, nothing in town gives an answer away', () => {
  for (const state of STATES) {
    const { g, w } = town({ signed: false, offers: Object.fromEntries(TOWNIE_IDS.map((t) => [t, state])) });
    for (const t of TOWNIE_IDS) assert.equal(look(g, w, 'maisie', COST_AT[t]), costLine(content, t, undefined, 'maisie'), `${t}: ${state}`);
    w.go('maisie', 'plant_row');
    assert.ok(!g.view('maisie').targets.some((x) => ['shingle_bundle', 'porch_bricks'].includes(x.id)));
  }
});

test('confessing late turns the gift into the cost', () => {
  const { g, w } = town({ offers: { remy: 'taken' } });
  assert.match(look(g, w, 'trey', COST_AT.remy), /Folks are walking by/);
  assert.ok(g.view('trey').targets.some((x) => x.id === 'shingle_bundle'));
  w.go('remy', 'dixie_drive_in');
  assert.ok(g.as('remy', EV.OFFER_CHOOSE, { choice: 'confess' }).ok);
  assert.equal(look(g, w, 'trey', COST_AT.remy), costLine(content, 'remy', 'refused', 'trey'));
  const ids = g.view('trey').targets.map((x) => x.id);
  assert.ok(ids.includes('porch_bricks') && !ids.includes('shingle_bundle'));
});

test('nobody is told who said yes: not in a view, not on the page, and not in the words', () => {
  const { g, w } = town({ offers: Object.fromEntries(TOWNIE_IDS.map((t) => [t, 'taken'])) });
  for (const place of PLACES) for (const t of TOWNIE_IDS) {
    w.go(t, place);
    assert.doesNotMatch(JSON.stringify(g.view(t)), /offer_|"taken"|"refused"/, `${t} in ${place}`);
  }
  assert.doesNotMatch(JSON.stringify(publicContent(content)), /offer_/, 'the page downloads no conditions');
  for (const t of TOWNIE_IDS) for (const state of ['taken', 'refused']) for (const looker of TOWNIE_IDS) {
    assert.doesNotMatch(costLine(content, t, state, looker), /\b(offer|deal|bribe|accept|said (yes|no)|Tolliver (gave|paid|bought))/i, `${t} ${state} ${looker}`);
  }
});

test('the flags are worked out, never kept, so an old save shows it too', () => {
  const { g } = town({ offers: { remy: 'taken', maisie: 'confessed', trey: 'wait', delphine: undefined } });
  const save = serialize(g.party);
  assert.doesNotMatch(JSON.stringify(save.flags), /offer_/);
  assert.deepEqual(Object.keys(condContext(hydrate(content, save), 'trey').offers).sort(), ['offer_maisie_refused', 'offer_remy_taken']);
  const old = structuredClone(save); delete old.offers;
  assert.deepEqual(Object.keys(condContext(hydrate(content, old), 'trey').offers), []);
});

test('alone, one player sees all four', () => {
  const { g, w } = town({ who: ['remy'], offers: { remy: 'taken', trey: 'taken' } });
  for (const t of TOWNIE_IDS) assert.equal(look(g, w, 'remy', COST_AT[t]), costLine(content, t, g.party.offers[t].state, 'remy'));
});

test('it costs nothing the case needs: only words, and pictures that can be painted', () => {
  const all = Object.values(content.locations).flatMap((l) => l.hotspots.map((h) => [l, h]));
  for (const [, h] of all) for (const v of ['look', 'use', 'talk', 'take']) for (const r of h[v] ?? []) if (/offer_/.test(JSON.stringify(r.if ?? ''))) assert.equal(r.effects, undefined, h.id);
  const calls = [];
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { calls.push(k); return { addColorStop() {} , width: 0, a }; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const place of ['plant_row', 'town_square']) for (const p of content.locations[place].props) {
    assert.ok(content.locations[place].hotspots.some((h) => h.id === p.openWhen), p.openWhen);
    calls.length = 0; dark[p.key](brush(ctx), false); assert.equal(calls.length, 0, `${p.key} is empty until it is there`);
    dark[p.key](brush(ctx), true); assert.ok(calls.length, `${p.key} paints something`);
  }
  assert.deepEqual(Object.keys(SHOWS).sort(), ['confessed', 'refused', 'taken']);
});
