// The real server, real sockets.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers/harness.js';
import { EV } from '../shared/protocol.js';

let h;
before(async () => { h = await startServer(); });
after(() => h.stop());

async function party(...townies) {
  const out = [];
  let code;
  for (const townieId of townies) {
    const c = await h.client();
    const r = code ? await c.call(EV.PARTY_JOIN, { partyCode: code, name: townieId, townieId }) : await c.call(EV.PARTY_CREATE, { name: townieId, townieId });
    assert.ok(r.ok, r.message);
    code ??= r.partyCode;
    Object.assign(c, { token: r.playerToken, code });
    out.push(c);
  }
  return out;
}
const settle = () => new Promise((r) => { setTimeout(r, 120); });

test('health, page and libraries are served; the solution is not', async () => {
  assert.equal(await (await fetch(`${h.base}/healthz`)).text(), 'ok');
  for (const url of ['/', '/vendor/phaser.min.js', '/shared/protocol.js', '/content.json', '/js/main.js']) assert.equal((await fetch(h.base + url)).status, 200, url);
  for (const url of ['/data/clues.json', '/data/talks/tolliver.json', '/game/engine.js', '/server/net.js']) assert.equal((await fetch(h.base + url)).status, 404, url);
});

test('four join, a fifth is refused, a taken townie is refused', async () => {
  const four = await party('remy', 'maisie', 'trey');
  const x = await h.client();
  assert.equal((await x.call(EV.PARTY_JOIN, { partyCode: four[0].code, name: 'x', townieId: 'remy' })).code, 'TOWNIE_TAKEN');
  assert.ok((await x.call(EV.PARTY_JOIN, { partyCode: four[0].code, name: 'x' })).ok);
  const y = await h.client();
  assert.equal((await y.call(EV.PARTY_JOIN, { partyCode: four[0].code, name: 'y' })).code, 'PARTY_FULL');
});

test('friends can join after the game has started', async () => {
  const [a] = await party('remy');
  assert.ok((await a.call(EV.PARTY_START)).ok);
  const b = await h.client();
  assert.ok((await b.call(EV.PARTY_JOIN, { partyCode: a.code, name: 'late', townieId: 'trey' })).ok);
  await settle();
  assert.equal(b.last(EV.VIEW).status, 'PLAYING');
  assert.ok(b.last(EV.BEAT), 'and land in the film that is running');
});

test('drop and rejoin: same townie, same pockets, others see "away"', async () => {
  const [a, b] = await party('remy', 'maisie');
  await a.call(EV.PARTY_START);
  b.close();
  await settle();
  assert.equal(a.last(EV.VIEW).players.find((p) => p.name === 'maisie').connected, false);
  const b2 = await h.client();
  assert.ok((await b2.call(EV.PARTY_REJOIN, { partyCode: a.code, playerToken: b.token })).ok);
  await settle();
  assert.equal(b2.last(EV.VIEW).you.townieId, 'maisie');
  assert.deepEqual(b2.last(EV.VIEW).pockets.items, ['tape_recorder']);
});

test('bad payloads, strangers and floods are turned away', async () => {
  const s = await h.client();
  assert.equal((await s.call(EV.MOVE_TO, { x: 1, y: 1 })).code, 'NOT_IN_PARTY');
  assert.equal((await s.call(EV.PARTY_CREATE, { name: '', townieId: 'remy' })).code, 'BAD_PAYLOAD');
  const [a] = await party('remy');
  const replies = await Promise.all(Array.from({ length: 40 }, () => a.call(EV.MOVE_TO, { x: 100, y: 300 })));
  assert.ok(replies.some((r) => r.code === 'RATE_LIMITED'));
});

test('a wiped server is rebuilt from the host\'s save', async () => {
  const [a, b] = await party('remy', 'delphine');
  await a.call(EV.PARTY_START);
  await a.next(EV.SNAPSHOT, 7000).catch(() => {});
  const { snapshot } = a.last(EV.SNAPSHOT);
  assert.equal(b.last(EV.SNAPSHOT), undefined, 'only the host gets the save');
  const fresh = await startServer();
  try {
    const a2 = await fresh.client();
    assert.equal((await a2.call(EV.PARTY_REJOIN, { partyCode: a.code, playerToken: a.token })).code, 'PARTY_NOT_FOUND');
    assert.equal((await a2.call(EV.PARTY_RESTORE, { snapshot, playerToken: 'stranger' })).ok, false);
    assert.ok((await a2.call(EV.PARTY_RESTORE, { snapshot, playerToken: a.token })).ok);
    const b2 = await fresh.client();
    assert.ok((await b2.call(EV.PARTY_REJOIN, { partyCode: a.code, playerToken: b.token })).ok);
    assert.equal((await a2.call(EV.PARTY_RESTORE, { snapshot: { v: 1 }, playerToken: a.token })).ok, false);
  } finally { fresh.stop(); }
});
