// E2.11 Act 2 with every answer to Tolliver.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct2 } from './helpers/act2.js';
import { restore, wednesday } from './helpers/monkey.js';
import { OFFER_CHOICES, TOWNIE_IDS } from '../shared/protocol.js';
import { serialize } from '../game/state.js';

const LAST = content.talks.police_jury.nodes.how.choices.map((c) => c.label);
const WALKERS = content.votes.act2_walker.options.map((o) => o.id);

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
