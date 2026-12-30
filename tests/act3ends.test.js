// E3.14 Every way the story can end, reached by playing: by one to four players, by the shortest route and the longest.
// Every answer to Tolliver is in act3offers.test.js, and the monkey is in act3random.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { FRIDAY, playAct3 } from './helpers/act3.js';
import { atTheEnd, dash, fridayMorning, josie, keptSecret, result } from './helpers/ends.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';

/** Nobody skips: every film runs to its end, so everybody is sent all of it. */
function watching(g) { g.skipFilms = () => { for (let i = 0; i < 2000 && g.party.cutscene; i++) g.advance(2000); }; return g; }
const filmsSent = (g, t) => new Set(g.got(g.tokens[t], EV.BEAT).map((b) => b.scriptId));
const party = (n) => TOWNIE_IDS.slice(0, n);

// The films only one result, or only one Josie, may show.
const SHOWS = { gold: ['bank_wades', 'other_side'], silver: ['bank_waits', 'papers_to_grade'], none: ['bank_door', 'homework'] };
const RIDE = { called: ['front_seat'], book: ['black_book'], neither: [] };
const ONLY = [...Object.values(SHOWS), ...Object.values(RIDE)].flat();

/** Plays on to the last card, and checks that what was settled at the trial is what everybody was shown. */
function toTheEnd(g, options, want) {
  playAct3(g, { ...options, until: 'trial' });
  const settled = [result(g.party), josie(g.party)];
  assert.deepEqual(settled, want);
  playAct3(g, options);
  atTheEnd(g);
  assert.deepEqual([result(g.party), josie(g.party)], settled, 'nothing after the trial may change it');
  for (const token of Object.values(g.tokens)) keptSecret(g, token);
}
function shown(g, [how, her]) {
  for (const t of Object.keys(g.tokens)) assert.deepEqual([...filmsSent(g, t)].filter((s) => ONLY.includes(s)).sort(), [...SHOWS[how], ...RIDE[her]].sort(), `${t} should see how it came out`);
}

// Gold needs the call to Tulsa, so these seven are all there are. What each party leaves undone on Friday is all that differs.
const SEVEN = [
  ['gold', 'called', {}],
  ['silver', 'called', { skip: ['register'] }],
  ['silver', 'book', { josie: 'book' }],
  ['silver', 'neither', { skip: ['book'] }],
  ['none', 'called', { skip: ['page', 'register'] }],
  ['none', 'book', { skip: ['run'], josie: 'book' }],
  ['none', 'neither', { skip: ['run', 'page', 'register', 'book'] }],
];
for (const [how, her, options] of SEVEN) {
  test(`one to four players can play their way to ${how}, with Josie: ${her}`, () => {
    for (const n of [1, 2, 3, 4]) { const g = watching(fridayMorning(n)); toTheEnd(g, options, [how, her]); shown(g, [how, her]); }
  });
}

test('each thing gold asks for is needed: without any one of them, the same Friday comes to less', () => {
  for (const [skip, want] of [['run', 'none'], ['page', 'none'], ['register', 'silver'], ['book', 'silver']]) {
    const g = fridayMorning(2);
    playAct3(g, { skip: skip === 'page' ? ['page', 'register'] : [skip], until: 'trial' }); // she will not open the register without the page
    assert.equal(result(g.party), want, skip);
  }
  for (const t of TOWNIE_IDS) toTheEnd(fridayMorning(2), { offers: { [t]: 'take' } }, ['silver', 'called']);
});

test('whatever they left undone on Friday, the goal on Saturday is always something they can still do', () => {
  const GOAL = { order: 'trial', trial: 'river', river: 'bar', bar: 'dusk', dusk: 'home' };
  const g = fridayMorning(2, 'rushed');
  const goal = () => g.view(Object.keys(g.tokens)[0]).objective.id;
  assert.equal(goal(), 'friday');
  const x = playAct3(g, { skip: FRIDAY, until: 'opened' });
  x.at('trey', 'town_square', 'exercises', 'use'); x.say('trey', 'Pick up the pencil.', 'Write it in. Go to Saturday.'); g.skipFilms();
  assert.equal(goal(), GOAL.order);
  for (const step of ['trial', 'river', 'bar', 'dusk']) { playAct3(g, { until: step }); assert.equal(goal(), GOAL[step], step); }
});

for (const n of [1, 2, 3, 4]) {
  test(`all three acts in one go, ${n} playing: the shortest way there is`, () => {
    const g = watching(localGame(party(n)));
    dash(g);
    atTheEnd(g); shown(g, ['none', 'neither']);
    assert.deepEqual([...g.party.board.deductions].sort(), ['two_places', 'wallet_planted'], 'they found what Act 1 cannot do without, and nothing else');
    for (const token of Object.values(g.tokens)) keptSecret(g, token);
  });

  test(`all three acts in one go, ${n} playing: the longest way, with everything in it`, () => {
    const g = watching(localGame(party(n)));
    playAct1(g, { until: 'gideon_met' });
    const w = guide(g);
    w.go('trey', 'old_landing'); w.act('trey', 'sarge', 'talk'); w.talkOut('trey'); // chisel_man, which nobody tells twice
    w.go('delphine', 'old_landing'); w.act('delphine', 'pier_edge', 'look');
    w.go('trey', 'town_square'); w.act('trey', 'tad', 'talk'); w.talkOut('trey');
    assert.ok(g.as('trey', EV.CLUE_PIN, { clueId: 'chisel_man', via: 'cb' }).ok); // he listens to channel 19, and Tolliver says so
    playAct3(g);
    atTheEnd(g); shown(g, ['gold', 'called']);
    assert.deepEqual([...g.party.board.deductions].sort(), Object.keys(content.deductions).sort(), 'every card on the board');
    const known = new Set([...g.party.board.pins.map((p) => p.id), ...TOWNIE_IDS.flatMap((t) => g.party.townies[t].notes)]);
    assert.deepEqual(Object.keys(content.clues).filter((c) => !known.has(c) && !c.startsWith('offer_')), [], 'every note in the game');
    for (const token of Object.values(g.tokens)) keptSecret(g, token);
  });
}
