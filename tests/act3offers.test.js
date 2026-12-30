// E3.14 Act 3 with every answer to Tolliver, and what each of them does to the trial.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame } from './helpers/local.js';
import { playAct3 } from './helpers/act3.js';
import { atTheEnd, everybody, fridayMorning, result } from './helpers/ends.js';
import { restore } from './helpers/monkey.js';
import { OFFER_CHOICES, TOWNIE_IDS } from '../shared/protocol.js';
import { serialize } from '../game/state.js';

const STATE = { take: 'taken', refuse: 'refused', wait: 'wait', confess: 'confessed' };
function checkOffers(g, plan) {
  for (const t of TOWNIE_IDS) assert.equal(g.party.offers[t].state, STATE[plan[t]], `${t}: ${plan[t]}`);
  atTheEnd(g);
  assert.equal(result(g.party), Object.values(plan).includes('take') ? 'silver' : 'gold');
}

test('answering Tolliver first thing on Friday, all four the same way, leaves the whole act playable', () => {
  for (const choice of OFFER_CHOICES) for (const n of [1, 2, 3, 4]) {
    const g = fridayMorning(n);
    playAct3(g, { offers: everybody(choice) });
    checkOffers(g, everybody(choice));
  }
});

// He is kept waiting until the last thing on Friday, and then all four answer. Each party size gets 64 of the 256.
test('all 256 combinations of answers to Tolliver can be played from Friday night to the last card', () => {
  const waiting = [1, 2, 3, 4].map((n) => { const g = fridayMorning(n); playAct3(g, { until: 'book', offers: everybody('wait') }); return serialize(g.party); });
  for (let i = 0; i < 256; i++) {
    const digits = TOWNIE_IDS.map((t, k) => Math.floor(i / 4 ** k) % 4);
    const plan = Object.fromEntries(TOWNIE_IDS.map((t, k) => [t, OFFER_CHOICES[digits[k]]]));
    const size = digits.reduce((a, b) => a + b) % 4;
    const g = restore(localGame(TOWNIE_IDS.slice(0, size + 1)), waiting[size]);
    // Every other party lets things go by at the trial, and says the last thing it can instead of the first.
    const pick = i % 2 ? (t) => t.choices.at(t.key.startsWith('trial:open') ? 0 : -1) : undefined;
    try { playAct3(g, { offers: plan, pick }); checkOffers(g, plan); } catch (e) { e.message = `${JSON.stringify(plan)}: ${e.message}`; throw e; }
  }
});
