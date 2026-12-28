// A walkthrough of Act 1 as code. If this stops working, Act 1 stopped being finishable.
import assert from 'node:assert/strict';
import { EV } from '../../shared/protocol.js';

export function guide(g) {
  const must = (r, what) => { assert.ok(r.ok, `${what}: ${r.code} ${r.message ?? ''}`); return r; };
  const here = (id) => g.party.townies[id].locationId;
  const api = {
    /** travel to a place on the way, exits included */
    go(townie, place) {
      if (here(townie) === place) return;
      if (g.party.visited.includes(place)) { must(g.as(townie, EV.TRAVEL, { locationId: place }), `travel to ${place}`); return; }
      const hub = 'town_square';
      if (here(townie) !== hub) api.exit(townie, `to_${hub}`);
      if (place !== hub) api.exit(townie, `to_${place}`);
    },
    exit(townie, exitId) { must(g.as(townie, EV.EXIT_USE, { exitId }), exitId); g.advance(12000); },
    act(townie, targetId, verb, itemId) {
      const r = must(g.as(townie, EV.ACT, { targetId, verb, itemId }), `${verb} ${targetId}`);
      g.advance(12000);
      return r;
    },
    /** click through a conversation, first open choice each time */
    talkOut(townie, pick = () => 0) {
      for (let i = 0; i < 60; i++) {
        const { talk } = g.view(townie);
        if (!talk) return;
        assert.ok(!talk.testimony, 'talkOut cannot argue with a witness');
        const c = talk.choices[Math.min(pick(talk), talk.choices.length - 1)];
        g.as(townie, EV.TALK_FLOOR);
        must(g.as(townie, EV.TALK_CHOOSE, { index: c.i }), `choice "${c.label}"`);
        g.skipFilms();
      }
      assert.fail('conversation never ended');
    },
    leaveTalks() {
      for (const t of ['remy', 'maisie', 'trey', 'delphine']) {
        if (!g.party.talks[here(t)]) continue;
        const { talk } = (g.as(t, EV.TALK_FLOOR), g.view(t));
        if (!talk) continue;
        if (talk.mustFinish || (talk.choices.length && !talk.testimony)) api.talkOut(t, (x) => x.choices.length - 1);
        else g.as(t, EV.TALK_LEAVE);
      }
    },
    pin(clueId) {
      if (g.party.board.pins.some((p) => p.id === clueId)) return;
      const who = Object.values(g.party.townies).find((t) => t.notes.includes(clueId));
      assert.ok(who, `nobody knows ${clueId}`);
      api.go(who.id, 'dixie_drive_in');
      must(g.as(who.id, EV.CLUE_PIN, { clueId, via: 'hand' }), `pin ${clueId}`);
    },
    link(a, b) {
      const players = Object.values(g.party.players).filter((p) => p.connected);
      const p = players.find((x) => x.pid !== g.party.board.coldPid) ?? players[0];
      api.go(p.townieId, 'dixie_drive_in');
      must(g.send(p.token, EV.BOARD_LINK, { a, b }), `link ${a} + ${b}`);
      const other = players.find((x) => x !== p);
      if (other) must(g.send(other.token, EV.BOARD_SECOND), 'second');
    },
  };
  return api;
}

export const STAGES = ['hired', 'tray_seen', 'wallet_planted', 'gideon_open', 'gideon_met', 'tolliver_met', 'crypt_open', 'nook_seen', 'shard_1', 'two_places'];

/** Plays from wherever the party is now. `until` stops once that stage is reached. */
export function playAct1(g, { vote = 'sarge', until } = {}) {
  const reached = () => until && (g.party.flags[until] || g.party.board.deductions.includes(until));
  const w = guide(g);
  const did = (f) => Boolean(g.party.flags[f]);
  const solved = (d) => g.party.board.deductions.includes(d);
  const lead = Object.values(g.party.players)[0].townieId;
  if (g.party.status === 'LOBBY') g.as(lead, EV.PARTY_START);
  g.skipFilms();
  w.leaveTalks();
  if (!did('hired')) { w.go(lead, 'dixie_drive_in'); w.act(lead, 'zelda', 'talk'); w.talkOut(lead); }
  if (reached()) return;
  if (!did('tray_seen')) {
    w.go('trey', 'parish_jail'); w.go('remy', 'parish_jail');
    w.act('trey', 'payphone', 'use');
    w.act('remy', 'evidence_tray', 'use');
    assert.ok(did('tray_seen'), 'the distraction should open the tray');
  }
  if (reached()) return;
  if (!solved('wallet_planted')) { w.pin('dry_wallet'); w.pin('open_wagon'); w.link('dry_wallet', 'open_wagon'); }
  if (reached()) return;
  if (!did('gideon_open')) {
    w.go('maisie', 'parish_jail');
    w.act('maisie', 'sheriff_mouton', 'talk');
    while (g.view('maisie').talk.testimony.page !== 2) { g.as('maisie', EV.TALK_FLOOR); g.as('maisie', EV.TALK_PAGE, { dir: 1 }); }
    assert.equal(g.as('maisie', EV.TALK_PRESENT, { id: 'wallet_planted' }).hit, true);
    w.talkOut('maisie');
  }
  if (reached()) return;
  if (!did('gideon_met')) { w.go('remy', 'parish_jail'); w.act('remy', 'gideon', 'talk'); w.talkOut('remy'); }
  if (reached()) return;
  if (!did('tolliver_met')) {
    for (const t of ['maisie', 'remy', 'trey', 'delphine']) w.go(t, 'town_square');
    w.act('maisie', 'tolliver', 'talk'); w.talkOut('maisie');
  }
  if (reached()) return;
  if (!did('crypt_open')) {
    if (!did('oil_taken')) { w.go('remy', 'dixie_drive_in'); w.act('remy', 'toolbox', 'take'); }
    const holder = (item) => Object.values(g.party.townies).find((t) => t.inventory.includes(item));
    if (!holder('working_key')) {
      for (const item of ['rusty_key', 'penetrating_oil']) {
        const h = holder(item);
        if (h.id !== 'remy') { w.go('remy', 'dixie_drive_in'); w.go(h.id, 'dixie_drive_in'); assert.ok(g.as(h.id, EV.ITEM_GIVE, { townieId: 'remy', itemId: item }).ok); }
      }
      assert.ok(g.as('remy', EV.ITEM_COMBINE, { a: 'rusty_key', b: 'penetrating_oil' }).ok);
    }
    const k = holder('working_key').id;
    w.go(k, 'cemetery'); w.act(k, 'crypt_gate', 'use');
  }
  if (reached()) return;
  if (!did('nook_seen')) { w.go('delphine', 'cemetery'); w.act('delphine', 'crypt_nook', 'take'); }
  if (reached()) return;
  if (!did('shard_1')) {
    const h = Object.values(g.party.townies).find((t) => t.inventory.includes('percy_cards'));
    w.go('delphine', 'cemetery');
    if (h.id !== 'delphine') { w.go(h.id, 'cemetery'); assert.ok(g.as(h.id, EV.ITEM_GIVE, { townieId: 'delphine', itemId: 'percy_cards' }).ok); }
    w.act('delphine', 'green_ghost', 'talk');
    assert.equal(g.as('delphine', EV.TALK_PRESENT, { id: 'percy_cards' }).hit, true);
    g.skipFilms(); w.talkOut('delphine');
  }
  if (reached()) return;
  if (!solved('two_places')) { w.pin('cane_on_pier'); w.pin('tolliver_alibi'); w.link('cane_on_pier', 'tolliver_alibi'); }
  if (reached()) return;
  if (g.party.vote && !g.party.vote.result) {
    for (const p of Object.values(g.party.players)) if (p.connected) g.send(p.token, EV.VOTE_CAST, { option: vote });
  }
  if (g.party.vote?.result) g.as(lead, EV.VOTE_CLOSE);
  g.skipFilms();
  assert.ok(did('episode_over'), 'Act 1 should end');
}
