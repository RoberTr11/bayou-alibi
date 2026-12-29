// E2.4 The Lucky Delta Lady: the way aboard, and the two notes you can bring back.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';
import { brush } from '../public/js/art/kit.js';
import * as town from '../public/js/art/scenesTown.js';
import * as dark from '../public/js/art/scenesDark.js';
import * as boat from '../public/js/art/scenesBoat.js';
import * as free from '../public/js/art/scenesFree.js';

const landing = (who, act = 2) => {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, 'old_landing');
  return { g, w };
};
const aboard = (who) => {
  const x = landing(who);
  for (const t of who) { x.w.exit(t, 'to_delta_lady_saloon'); x.w.exit(t, 'to_delta_lady_deck'); }
  return x;
};
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);

test('nobody boards in Act 1, and the refusal is in words', () => {
  const { g } = landing(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_delta_lady_saloon' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /Boo/);
  g.advance(12000);
  assert.equal(g.party.townies.trey.locationId, 'old_landing');
});

test('from Act 2 you can walk landing, saloon, top deck and all the way back', () => {
  const { g, w } = landing(['trey']);
  for (const [exit, place] of [['to_delta_lady_saloon', 'delta_lady_saloon'], ['to_delta_lady_deck', 'delta_lady_deck'], ['to_delta_lady_saloon', 'delta_lady_saloon'], ['to_old_landing', 'old_landing']]) {
    w.exit('trey', exit);
    assert.equal(g.party.townies.trey.locationId, place);
  }
});

test('only Remy can read the winch counter, and it stays his until he tells', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  for (const t of ['maisie', 'trey', 'delphine']) {
    w.act(t, 'davit_winch', 'look'); w.act(t, 'davit_winch', 'use');
    assert.equal(knows(g, t, 'winch_counter'), false, t);
  }
  w.act('remy', 'davit_winch', 'look');
  assert.ok(knows(g, 'remy', 'winch_counter'));
  assert.equal(JSON.stringify(g.view('trey')).includes('118'), false, 'Trey must not receive the number');
  assert.equal(JSON.stringify(g.got(g.tokens.trey, EV.SAY)).includes('agree'), false, 'finding it is whispered');
});

test('anyone can find the marks on the deck, each for themselves', () => {
  for (const t of TOWNIE_IDS) {
    const { g, w } = aboard([t]);
    w.act(t, 'deck_boards', 'look');
    assert.ok(knows(g, t, 'deck_marks'), t);
  }
});

test('the boat notes are written, and say what was seen', () => {
  for (const id of ['winch_counter', 'deck_marks']) {
    const c = content.clues[id];
    assert.ok(!c.stub && !/placeholder/i.test(c.text), id);
    assert.ok(c.title.length < 28, id);
    assert.equal(/tolliver|pruitt|rowed|alibi/i.test(c.text), false, `${id} must not draw the conclusion`);
  }
});

test('the painting does not give away the number only Remy can read', () => {
  const src = fs.readFileSync(new URL('../public/js/art/scenesBoat.js', import.meta.url), 'utf8');
  for (const n of content.clues.winch_counter.text.match(/\d{3}/g)) assert.equal(src.includes(`'${n}'`), false, n);
});

test('every location without finished art has a painting that draws', () => {
  const PAINT = { ...town, ...dark, ...boat, ...free };
  const scene = fs.readFileSync(new URL('../public/js/world/scene.js', import.meta.url), 'utf8');
  assert.match(scene, /\.\.\.boat/, 'the scene must know the boat paintings');
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  for (const [id, loc] of Object.entries(content.locations)) {
    assert.equal(typeof PAINT[id], 'function', `no painting for ${id}`);
    PAINT[id](brush(ctx), loc.size.w);
  }
});
