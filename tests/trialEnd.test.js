// E3.9 How the trial ends: he walks away, the result is kept quiet, and the words stay inside their limits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { playAct3, trial } from './helpers/act3.js';
import { HERE, FOUND, floor, won, saturday, talk, letters, exercises } from './helpers/trial.js';
import { EV } from '../shared/protocol.js';
import { CARDS } from '../public/js/art/cards.js';
import * as dark from '../public/js/art/scenesDark.js';
import * as free from '../public/js/art/scenesFree.js';
import { brush } from '../public/js/art/kit.js';

function toTheWalk(g) {
  while (g.party.cutscene?.id !== 'he_walks') { if (g.party.cutscene) { g.skipFilms(); continue; } g.as(floor(g), EV.TALK_CHOOSE, { index: g.view(floor(g)).talk.choices[0].i }); }
}

test('nobody touching anything in the last film still ends it, with the result set', () => {
  const x = saturday(['trey', 'remy'], { ...FOUND, josie_called: true }); const { g } = x;
  x.w.act('trey', 'microphone', 'use');
  toTheWalk(g);
  assert.deepEqual(won(g), []);
  g.advance(10 * 60000);
  assert.ok(g.party.flags.trial_done); assert.deepEqual(won(g), ['won_silver', 'won_gold']);
});

test('silver is the picture and the page; gold is all of it, and nothing less', () => {
  const all = { ...FOUND, josie_called: true };
  for (const [flags, taken, want] of [[{ tolliver_ran: true }, [], []], [{ page_found: true, register_open: true, josie_called: true }, [], []], [{ tolliver_ran: true, page_found: true }, [], ['won_silver']],
    [{ ...FOUND, josie_book: true }, [], ['won_silver']], [{ ...all, register_open: undefined }, [], ['won_silver']], [all, ['delphine'], ['won_silver']], [all, [], ['won_silver', 'won_gold']]]) {
    const x = saturday(['trey'], flags, { taken }); x.w.act('trey', 'microphone', 'use'); trial(x.g);
    assert.deepEqual(won(x.g), want, JSON.stringify([flags, taken]));
    assert.doesNotMatch(JSON.stringify(x.g.view('trey')), /won_|gold|silver ending/, 'and nobody is told');
  }
  const x = saturday(['trey'], all, { state: 'wait' }); x.w.act('trey', 'microphone', 'use'); trial(x.g);
  assert.deepEqual(won(x.g), ['won_silver', 'won_gold'], 'asking him for time was not keeping quiet');
});

test('the last film answers the pier for a party that could not, and nobody lets Pruitt have it', () => {
  const line = content.scripts.he_walks.beats[1].cmds.find((c) => c.byFlag);
  assert.ok(line.text && line.options.true && line.text !== line.options.true);
  for (const [flags, want, not] of [[{}, line.text, line.options.true], [{ tolliver_ran: true }, line.options.true, line.text]]) {
    const { g, w } = saturday(['trey'], flags); w.act('trey', 'microphone', 'use'); toTheWalk(g); g.advance(10 * 60000);
    const seen = JSON.stringify(g.got(g.tokens.trey, EV.BEAT));
    assert.ok(seen.includes(JSON.stringify(want)), want); assert.ok(!seen.includes(JSON.stringify(not)));
  }
  for (const c of [...talk.nodes.pruitt.choices, ...talk.nodes.easy.choices]) assert.ok(['carrying', 'deep', 'easy'].includes(c.next));
  assert.ok(talk.nodes.easy.choices.every((c) => ['carrying', 'deep'].includes(c.next)), 'the easy answer only goes one way');
});

test('what waits for the sandbar still waits, nobody is a winner, and Isaac Moss stays unsaid', () => {
  const all = JSON.stringify([talk, letters, exercises, content.locations[HERE], ...['saturday_open', 'trial_tapes', 'trial_names', 'he_walks'].map((s) => content.scripts[s].beats.map((b) => b.cmds))]);
  assert.doesNotMatch(all, /taught (him|me) to (walk|read)|took a week|roast|thirty-one years|you win|we won|\bguilty\b|arrest/i);
  assert.doesNotMatch(all, /Tulsa|Jo Hayes/);
  assert.equal(all.match(/Isaac Moss/g).length, 1);
  for (const n of [...Object.values(talk.nodes), ...Object.values(letters.nodes)]) { assert.ok(n.text.length < 450, `${n.text.length}: ${n.text.slice(0, 40)}`); assert.ok(Object.keys(n.reads ?? {}).length <= 2); }
});

test('everything on Saturday has a painting', () => {
  let calls = 0;
  const paint = { ...dark, ...free };
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const c of Object.keys(CARDS).filter((id) => id.startsWith('trial_'))) for (const t of [0, 1.3, 5]) { calls = 0; CARDS[c](brush(ctx), t); assert.ok(calls > 20, c); }
  for (const p of ['steps_mic', 'left_cane', 'exercises']) { calls = 0; paint[p](brush(ctx), false); assert.equal(calls, 0); paint[p](brush(ctx), true); assert.ok(calls > 3, p); }
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can get here from the start of the game, on foot, with everything`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct3(g, { until: 'trial' });
    assert.deepEqual(won(g), ['won_silver', 'won_gold']);
  });
}
