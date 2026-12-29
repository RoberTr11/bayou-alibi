// E2.2 The Offers: a secret between friends. The server must never let it show.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct1, guide } from './helpers/act1.js';
import { EV, TOWNIE_IDS, ERR } from '../shared/protocol.js';

const choose = (g, who, choice) => g.as(who, EV.OFFER_CHOOSE, { choice });
const ready = (who = TOWNIE_IDS) => { const g = localGame(who); playAct1(g); return g; };
const WITHHELD = Object.fromEntries(TOWNIE_IDS.map((id) => [id, content.offers[id].clue]));
const holdBack = (g, id) => g.party.townies[id].notes.push(WITHHELD[id]);

test('nothing can be answered before Act 2', () => {
  const g = localGame(['remy']);
  g.as('remy', EV.PARTY_START); g.skipFilms();
  assert.equal(choose(g, 'remy', 'take').code, ERR.WRONG_STATE);
  assert.equal(g.view('remy').offer, null);
});

test('each player gets a private meeting; taking, refusing and waiting look the same to everyone else', () => {
  const views = {};
  for (const choice of ['take', 'refuse', 'wait']) {
    const g = ready();
    const m = g.view('remy').offer.meeting;
    assert.equal(m.townieId, 'remy');
    assert.equal(m.state, 'pending');
    assert.ok(m.pitch.length > 1, 'Tolliver makes a pitch');
    assert.equal(g.view('maisie').offer.meeting.townieId, 'maisie', 'Maisie has her own meeting, not Remy\'s');
    const before = JSON.stringify(g.view('maisie'));
    const mark = g.inbox[g.tokens.maisie].length;
    assert.ok(choose(g, 'remy', choice).ok);
    const after = g.inbox[g.tokens.maisie].slice(mark);
    assert.ok(after.every((x) => x.event === EV.VIEW), `only a view reaches Maisie, got ${after.map((x) => x.event)}`);
    views[choice] = JSON.stringify(g.view('maisie'));
    assert.equal(views[choice], before, `Maisie's view did not change when Remy chose to ${choice}`);
    for (const id of ['trey', 'delphine']) assert.equal(JSON.stringify(g.view(id)).includes('"taken"'), false);
  }
  assert.equal(views.take, views.refuse);
  assert.equal(views.take, views.wait);
});

test('a taken offer holds the note back, and says so only to the one who took it', () => {
  const g = ready();
  const w = guide(g);
  holdBack(g, 'remy'); holdBack(g, 'trey');
  assert.ok(choose(g, 'remy', 'take').ok);
  assert.ok(choose(g, 'trey', 'refuse').ok);
  w.go('remy', 'dixie_drive_in'); w.go('trey', 'dixie_drive_in');
  const r = g.as('remy', EV.CLUE_PIN, { clueId: WITHHELD.remy, via: 'hand' });
  assert.equal(r.code, ERR.LOCKED);
  assert.equal(g.as('remy', EV.CLUE_PIN, { clueId: WITHHELD.remy, via: 'cb' }).code, ERR.LOCKED, 'the CB is no way round it');
  assert.ok(g.as('trey', EV.CLUE_PIN, { clueId: WITHHELD.trey, via: 'hand' }).ok, 'refusing costs nothing at the board');
  assert.equal(g.party.board.pins.some((p) => p.id === WITHHELD.remy), false);
});

test('a withheld note can always be freed by confessing, by anyone who swaps into that townie', () => {
  const g = localGame(['remy', 'maisie']);
  playAct1(g);
  const w = guide(g);
  holdBack(g, 'remy');
  assert.ok(choose(g, 'remy', 'take').ok);
  g.engine.disconnect(g.party, g.tokens.remy);             // Remy's player leaves with the secret
  g.as('remy', EV.EMOTE_PLAY, { emote: 'wave' });           // Maisie's player swaps into Remy
  w.go('remy', 'dixie_drive_in');
  assert.equal(g.party.players[g.tokens.maisie].townieId, 'remy');
  assert.equal(g.view('remy').offer.confess, 'remy', 'whoever holds Remy can confess');
  assert.equal(g.as('remy', EV.CLUE_PIN, { clueId: WITHHELD.remy, via: 'hand' }).code, ERR.LOCKED);
  const done = choose(g, 'remy', 'confess');
  assert.ok(done.ok && done.reply);
  assert.ok(g.party.board.pins.some((p) => p.id === 'offer_remy'), 'the confession is on the board');
  assert.ok(g.as('remy', EV.CLUE_PIN, { clueId: WITHHELD.remy, via: 'hand' }).ok, 'and the note is free');
  assert.equal(g.view('remy').offer?.confess ?? null, null);
});

test('confessing only works at the Drive-In and only after taking it', () => {
  const g = ready();
  const w = guide(g);
  assert.equal(choose(g, 'trey', 'confess').code, ERR.WRONG_STATE, 'nothing to confess yet');
  choose(g, 'trey', 'take');
  w.go('trey', 'parish_jail');
  assert.equal(g.view('trey').offer?.confess ?? null, null);
  assert.equal(choose(g, 'trey', 'confess').code, ERR.NOT_HERE);
  w.go('trey', 'dixie_drive_in');
  assert.ok(choose(g, 'trey', 'confess').ok);
  assert.equal(choose(g, 'trey', 'confess').code, ERR.WRONG_STATE, 'once is enough');
});

test('alone, one player answers all four offers, one at a time', () => {
  const g = ready(['remy']);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const m = g.view('remy').offer.meeting;
    seen.push(m.townieId);
    assert.ok(choose(g, 'remy', i === 1 ? 'wait' : 'take').ok);
  }
  assert.deepEqual(seen, ['remy', 'maisie', 'trey', 'delphine']);
  assert.equal(g.view('remy').offer.meeting.state, 'wait', 'the one asked about later comes back');
  assert.ok(choose(g, 'remy', 'refuse').ok);
  assert.equal(g.view('remy').offer?.meeting ?? null, null);
});

test('with friends, nobody answers for a seat that is not theirs', () => {
  const g = ready(['remy', 'maisie']);
  choose(g, 'remy', 'take'); choose(g, 'remy', 'take');    // the second one has nobody to talk to
  assert.equal(g.party.offers.trey, undefined);
  assert.equal(g.party.offers.maisie, undefined);
  assert.equal(g.view('remy').offer?.meeting ?? null, null);
});

test('the act can be finished with all four taken and silent', () => {
  const g = ready();
  const w = guide(g);
  for (const id of TOWNIE_IDS) { holdBack(g, id); assert.ok(choose(g, id, 'take').ok); }
  // Nothing the story needs depends on a withheld note.
  for (const d of Object.values(content.deductions)) if (d.needed) assert.ok(!d.links.some((l) => Object.values(WITHHELD).includes(l)));
  assert.ok(g.view('remy').objective, 'there is always something to do');
  // Every other note still goes on the board; only the four withheld ones stay in pockets.
  for (const id of TOWNIE_IDS) {
    w.go(id, 'dixie_drive_in');
    assert.equal(g.as(id, EV.CLUE_PIN, { clueId: WITHHELD[id], via: 'hand' }).code, ERR.LOCKED);
  }
  // Whenever they like, they can still come clean.
  for (const id of TOWNIE_IDS) assert.ok(choose(g, id, 'confess').ok);
  assert.equal(Object.values(g.party.offers).every((o) => o.state === 'confessed'), true);
  for (const id of TOWNIE_IDS) assert.ok(g.as(id, EV.CLUE_PIN, { clueId: WITHHELD[id], via: 'hand' }).ok);
});

function mulberry(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

test('no amount of random answering, swapping or dropping out can trap a withheld note', () => {
  for (let seed = 1; seed <= 24; seed++) {
    const rand = mulberry(seed);
    const pick = (a) => a[Math.floor(rand() * a.length)];
    const g = localGame(TOWNIE_IDS.slice(0, 1 + (seed % 4)));
    playAct1(g);
    for (const id of TOWNIE_IDS) holdBack(g, id);
    const people = Object.values(g.party.players);
    for (let i = 0; i < 60; i++) {
      const p = pick(people);
      if (rand() < 0.1 && people.filter((x) => x.connected).length > 1 && p.connected) g.engine.disconnect(g.party, p.token);
      else if (!p.connected) g.engine.connect(g.party, p.token);
      if (!p.connected) continue;
      const act = rand();
      if (act < 0.5) g.send(p.token, EV.OFFER_CHOOSE, { choice: pick(['take', 'refuse', 'wait']) });
      else if (act < 0.6) g.send(p.token, EV.TOWNIE_TAKE, { townieId: pick(TOWNIE_IDS) });
      else if (act < 0.8) g.send(p.token, EV.OFFER_CHOOSE, { choice: 'confess' });
      else g.send(p.token, EV.CLUE_PIN, { clueId: pick(Object.values(WITHHELD)), via: pick(['hand', 'cb']) });
    }
    for (const p of people) if (!p.connected) g.engine.connect(g.party, p.token);
    const w = guide(g);
    for (const id of TOWNIE_IDS) {
      if (g.party.offers[id]?.state !== 'taken') continue;
      w.go(id, 'dixie_drive_in');
      const r = choose(g, id, 'confess');
      assert.ok(r.ok, `seed ${seed}: ${id} could not confess: ${r.message}`);
    }
    for (const id of TOWNIE_IDS) {
      if (g.party.board.pins.some((x) => x.id === WITHHELD[id])) continue;
      w.go(id, 'dixie_drive_in');
      assert.ok(g.as(id, EV.CLUE_PIN, { clueId: WITHHELD[id], via: 'hand' }).ok, `seed ${seed}: ${id}'s note is stuck`);
    }
  }
});
