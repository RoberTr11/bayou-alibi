import test from 'node:test';
import assert from 'node:assert';
import { localGame, content } from './helpers/local.js';
import { EV } from '../shared/protocol.js';
import { createEngine } from '../game/engine.js';
import { createParty, addPlayer } from '../game/state.js';

test('debug jump moves party, updates act, flags, and items', () => {
  const g = localGame(['remy']);
  const res = g.send('tok_remy', EV.DEBUG_JUMP, {
    act: 2,
    locationId: 'town_square',
    flag: 'act1_cane_tad',
    value: true,
    itemId: Object.keys(content.items)[0]
  });
  assert.equal(res.ok, true);
  assert.equal(g.party.act, 2);
  assert.equal(g.party.townies.remy.locationId, 'town_square');
  assert.equal(g.party.flags.act1_cane_tad, true);
  assert.equal(g.party.townies.remy.inventory.includes(Object.keys(content.items)[0]), true);
});

test('debug jump rejected when debug is false', () => {
  const io = { epoch: 1, now: () => 1000, schedule: () => {}, cancel: () => {}, send: () => {} };
  const engine = createEngine(content, io); // debug: false by default
  const party = createParty(content, { code: 'TEST', now: 1000 });
  addPlayer(party, { token: 'tok_remy', name: 'Remy', townieId: 'remy', now: 1000 });
  const res = engine.handle(party, 'tok_remy', EV.DEBUG_JUMP, { act: 2 });
  assert.equal(res.ok, false);
});
