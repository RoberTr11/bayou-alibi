// E2.9 The heist: two holds, a read and an echo at once. Nothing times out, and a dropped hold is only a joke.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';

const { cards_with_ma: cards, davit, safe } = content.talks;
const ROUNDS = /mustard|bank side/i;
const ECHO = /birthday|a dollar, for|dial clicks|good hat|papers to a farm/i;
const ACT3 = /pruitt|lyle|taught|roast|second cane|took a week|somebody else was walking/i;
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const only = (g, clue) => TOWNIE_IDS.filter((t) => knows(g, t, clue));
const at = (g, t) => g.party.townies[t].locationId;
const holding = (g, t) => g.party.townies[t].hold;
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const say = (g, t, label) => {
  const c = g.view(t).talk?.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  const r = g.as(t, EV.TALK_CHOOSE, { index: c.i });
  assert.ok(r.ok, `${label}: ${r.code}`);
};
const as = (g, t) => { if (!Object.values(g.party.players).some((p) => p.townieId === t && p.connected)) g.as(t, EV.TALK_LEAVE); };
const said = (g, t) => g.got(g.tokens[t], EV.SAY).at(-1)?.text ?? '';

function aboard(who) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  const w = guide(g);
  for (const t of who) { w.go(t, 'old_landing'); w.exit(t, 'to_delta_lady_saloon'); }
  return { g, w };
}
function board(g, w, t, place) {
  as(g, t);
  if (at(g, t) === place) return;
  if (g.party.visited.includes(place)) { w.go(t, place); return; }
  if (!g.party.visited.includes('delta_lady_saloon')) { w.go(t, 'old_landing'); w.exit(t, 'to_delta_lady_saloon'); }
  w.go(t, 'delta_lady_saloon');
  if (at(g, t) !== place) w.exit(t, `to_${place}`);
}
function deal(g, w) {
  board(g, w, 'trey', 'delta_lady_saloon');
  w.act('trey', 'card_table', 'use');
  say(g, 'trey', labels(g, 'trey').find((l) => /^Deal me/.test(l)));
  say(g, 'trey', 'Keep dealing, and hush.');
  assert.equal(holding(g, 'trey'), 'cards');
}
function lift(g, w) {
  board(g, w, 'remy', 'delta_lady_deck');
  w.act('remy', 'davit_winch', 'use');
  if (g.view('remy').talk) { say(g, 'remy', 'Take the skiff up.'); say(g, 'remy', 'When he sits down at the gangway.'); say(g, 'remy', 'Hold it right there.'); }
  assert.equal(holding(g, 'remy'), 'davit');
}
const climb = (g, w) => { board(g, w, 'delphine', 'delta_lady_deck'); w.exit('delphine', 'to_pilothouse'); assert.equal(at(g, 'delphine'), 'pilothouse'); };
const listen = (g, w) => { w.act('delphine', 'safe', 'use'); if (labels(g, 'delphine').includes("The woman who's counting.")) say(g, 'delphine', "The woman who's counting."); };
const crack = (g) => { say(g, 'delphine', 'Turn the dial.'); say(g, 'delphine', 'Leave it how you found it.'); say(g, 'delphine', 'Out the way we came.'); };

test('there is nothing to find the tape with except the heist', () => {
  assert.ok(!content.clues.boat_tape.later);
  const { g, w } = aboard(TOWNIE_IDS);
  for (const t of TOWNIE_IDS) w.act(t, 'pilothouse_door', 'use');
  w.exit('delphine', 'to_delta_lady_deck');
  const r = g.as('delphine', EV.EXIT_USE, { exitId: 'to_pilothouse' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /Remy.*Ma Gaudet.*Trey/);
  assert.deepEqual(only(g, 'boat_tape'), []);
});

test('the skiff needs Trey at the table and Remy on the winch, both at once', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  w.exit('delphine', 'to_delta_lady_deck');
  const shut = () => g.as('delphine', EV.EXIT_USE, { exitId: 'to_pilothouse' }).code === ERR.LOCKED;
  deal(g, w); assert.ok(shut(), 'cards alone');
  lift(g, w);
  w.act('trey', 'saloon_bar', 'take'); // gets up from the table
  assert.ok(shut(), 'winch alone');
  deal(g, w); climb(g, w);
});

test('only Trey can lose this badly, and only Remy can work the winch', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  for (const t of ['remy', 'maisie', 'delphine']) {
    w.act(t, 'junior', 'talk');
    assert.ok(!labels(g, t).some((l) => /^Deal/.test(l)), t);
    g.as(t, EV.TALK_LEAVE);
  }
  for (const t of ['maisie', 'trey', 'delphine']) {
    w.exit(t, 'to_delta_lady_deck'); w.act(t, 'davit_winch', 'use');
    assert.equal(holding(g, t), null, t);
  }
});

test('only Maisie sees where Boo sits down, whoever opened the conversation', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  w.act('maisie', 'deck_plan', 'look');
  for (const t of TOWNIE_IDS) assert.equal(ROUNDS.test(screen(g, t)), false, `${t}, before`);
  deal(g, w);
  w.act('maisie', 'junior', 'look');
  g.as('trey', EV.TALK_LEAVE);
  for (const t of TOWNIE_IDS) assert.equal(ROUNDS.test(screen(g, t)), t === 'maisie', t);
});

test('Maisie can still read the plan if she comes in late, with the cards already going', () => {
  const { g, w } = aboard(['trey', 'maisie']);
  w.exit('maisie', 'to_delta_lady_deck');
  deal(g, w);
  w.exit('maisie', 'to_delta_lady_saloon');
  assert.equal(ROUNDS.test(screen(g, 'maisie')), false);
  w.act('maisie', 'card_table', 'use');
  assert.match(JSON.stringify(g.view('maisie').talk.reads), ROUNDS);
  assert.equal(holding(g, 'trey'), 'cards', 'watching does not stop the game');
  g.as('maisie', EV.TALK_LEAVE);
  w.act('maisie', 'ma', 'talk'); w.act('maisie', 'junior', 'talk');
  assert.equal(g.view('maisie').talk, null, 'they are both busy, and they say so');
});

test('guessing wrong about Boo costs a joke, as often as you like', () => {
  const { g, w } = aboard(['remy']);
  board(g, w, 'remy', 'delta_lady_deck');
  w.act('remy', 'davit_winch', 'use'); say(g, 'remy', 'Take the skiff up.');
  for (const where of ['up at the bow', 'back by the wheel', 'up at the bow']) { say(g, 'remy', `When he's ${where}.`); assert.equal(holding(g, 'remy'), null); say(g, 'remy', 'Try again.'); }
  say(g, 'remy', 'When he sits down at the gangway.');
  assert.equal(holding(g, 'remy'), 'davit');
  say(g, 'remy', 'Hold it right there.');
  w.act('remy', 'lucky_sign', 'use'); assert.equal(holding(g, 'remy'), null, 'he walked off');
  w.act('remy', 'davit_winch', 'use');
  assert.equal(holding(g, 'remy'), 'davit', 'nobody asks him about Boo twice');
});

test('a dropped hold before the safe is a line, and then you try again at once', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  deal(g, w); lift(g, w); climb(g, w);
  w.act('trey', 'saloon_bar', 'look'); assert.equal(holding(g, 'trey'), 'cards', 'looking around is not letting go');
  w.act('trey', 'saloon_bar', 'take');
  w.act('delphine', 'safe', 'use');
  assert.equal(g.view('delphine').talk, null); assert.match(said(g, 'delphine'), /rest of the deck/);
  w.act('trey', 'junior', 'talk'); assert.match(g.view('trey').talk.text, /washing his hands/); g.as('trey', EV.TALK_LEAVE);
  deal(g, w);
  w.act('remy', 'lucky_sign', 'use'); w.act('delphine', 'safe', 'use');
  assert.equal(g.view('delphine').talk, null); assert.match(said(g, 'delphine'), /back on that winch/);
  lift(g, w); listen(g, w); crack(g);
  assert.deepEqual(only(g, 'boat_tape'), ['delphine']);
});

test('a hold dropped with her hand on the dial is covered, and the dial waits', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  deal(g, w); lift(g, w); climb(g, w); listen(g, w);
  w.act('trey', 'saloon_bar', 'take');
  assert.deepEqual(labels(g, 'delphine'), ["It's gone quiet downstairs.", 'Step back.']);
  say(g, 'delphine', "It's gone quiet downstairs."); g.advance(10 * 60 * 1000); // nobody is counting
  say(g, 'delphine', 'Wait for Trey.');
  w.act('remy', 'lucky_sign', 'use');
  assert.deepEqual(labels(g, 'delphine'), ["It's gone quiet downstairs.", 'The skiff is gone.', 'Step back.']);
  say(g, 'delphine', 'The skiff is gone.'); say(g, 'delphine', 'Wait for Remy.');
  deal(g, w); lift(g, w); crack(g);
  assert.ok(knows(g, 'delphine', 'boat_tape'));
});

test('she can always get out, and coming back by the map does not skip the holds', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  deal(g, w); lift(g, w); climb(g, w);
  w.act('trey', 'saloon_bar', 'take'); w.act('remy', 'lucky_sign', 'use');
  w.exit('delphine', 'to_delta_lady_deck');
  assert.equal(at(g, 'delphine'), 'delta_lady_deck');
  w.go('delphine', 'pilothouse'); w.act('delphine', 'safe', 'use');
  assert.equal(g.view('delphine').talk, null);
  assert.ok(!g.party.flags.safe_open);
});

test('only Delphine hears who is standing at the safe; the tape is for whoever is in the room', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  deal(g, w); lift(g, w); climb(g, w);
  w.exit('maisie', 'to_delta_lady_deck'); w.exit('maisie', 'to_pilothouse');
  w.act('maisie', 'safe', 'use'); assert.equal(g.view('maisie').talk, null, 'it has nothing to say to Maisie');
  w.act('delphine', 'safe', 'use'); say(g, 'delphine', 'The man in the good hat.'); say(g, 'delphine', 'Listen again.');
  say(g, 'delphine', "The woman who's counting.");
  assert.ok(g.view('maisie').talk.outside);
  assert.deepEqual(only(g, 'boat_tape'), []);
  crack(g);
  assert.deepEqual(only(g, 'boat_tape').sort(), ['delphine', 'maisie']);
  for (const t of TOWNIE_IDS) assert.equal(ECHO.test(screen(g, t)), t === 'delphine', t);
  for (const t of ['remy', 'trey']) assert.doesNotMatch(screen(g, t), /Sunday supper, on tape/);
});

test('the ghost-ear charm saves her a guess, and that is all it does', () => {
  const { g, w } = aboard(TOWNIE_IDS);
  deal(g, w); lift(g, w); climb(g, w); w.act('delphine', 'safe', 'use');
  assert.ok(!labels(g, 'delphine').includes('Hold the shell, and pick one.'));
  g.party.townies.delphine.inventory.push('ghost_ear');
  say(g, 'delphine', 'Hold the shell, and pick one.'); crack(g);
});

test('any one of them can drop out in the middle, and somebody else picks them up', () => {
  for (const gone of ['trey', 'remy', 'delphine']) {
    const { g, w } = aboard(TOWNIE_IDS);
    deal(g, w); lift(g, w); climb(g, w); listen(g, w);
    g.engine.disconnect(g.party, g.tokens[gone]);
    if (gone !== 'delphine') assert.equal(holding(g, gone), gone === 'trey' ? 'cards' : 'davit', 'an empty chair keeps its grip');
    if (gone === 'delphine') { as(g, 'delphine'); listen(g, w); } // Maisie's player takes her over
    crack(g);
    assert.ok(knows(g, 'delphine', 'boat_tape'), gone);
    if (gone !== 'delphine') assert.doesNotMatch(screen(g, 'maisie'), ECHO);
  }
});

test('nothing here says whose walk it is, or what the river side is good for', () => {
  const clue = content.clues.boat_tape;
  const { pilothouse, delta_lady_saloon: saloon, delta_lady_deck: deck } = content.locations;
  assert.doesNotMatch(JSON.stringify([cards, davit, safe, pilothouse, saloon, deck, clue, content.clues.ghost_remembers]), ACT3);
  assert.doesNotMatch(JSON.stringify([cards, davit, safe, pilothouse]), /tolliver/i);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to the wrong walk, on foot`, () => {
    const g = localGame(['trey', 'remy', 'delphine', 'maisie'].slice(0, n));
    const w = guide(g);
    playAct1(g);
    assert.ok(!Object.values(g.party.townies).some((t) => t.inventory.includes('ghost_ear')), 'nobody has been to the botanica');
    deal(g, w); lift(g, w); climb(g, w); listen(g, w); crack(g);
    w.exit('delphine', 'to_delta_lady_deck');
    w.go('delphine', 'cemetery'); w.act('delphine', 'green_ghost', 'talk'); w.talkOut('delphine');
    assert.ok(knows(g, 'delphine', 'ghost_remembers'));
    w.pin('limp_tape'); w.pin('boat_tape'); w.link('limp_tape', 'boat_tape');
    assert.ok(g.party.board.deductions.includes('wrong_walk'));
  });
}
