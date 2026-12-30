// E3.9 The trial: four statements, up to four letters. Every party gets to the river.
import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from './helpers/local.js';
import { trial } from './helpers/act3.js';
import { HERE, FOUND, node, floor, labels, say, show, offers, won, SETS, friday, saturday, begin, NOTHING, restart, talk, letters, exercises } from './helpers/trial.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';

test('the sheet says plainly that Friday ends, and putting the pencil down costs nothing', () => {
  const { g, w } = friday(['trey', 'remy']);
  assert.equal(g.view('trey').objective.id, 'order');
  w.go('trey', 'town_square'); w.act('trey', 'exercises', 'use');
  say(g, 'trey', 'Pick up the pencil.');
  assert.equal(g.party.talks.town_square.node, 'apart', 'Remy is somewhere else');
  for (const id of ['pencil', 'apart']) assert.match(exercises.nodes[id].text, /it's Saturday.*Friday doesn't come back/);
  say(g, 'trey', 'Put the pencil down.');
  assert.ok(!g.party.flags.saturday); assert.equal(g.view('trey').objective.id, 'end');
  w.go('remy', 'town_square'); w.act('trey', 'exercises', 'use'); say(g, 'trey', 'Pick up the pencil.');
  assert.equal(g.party.talks.town_square.node, 'pencil');
});

test('Saturday has everybody in it: split up, dropped out, or told to stay put, and nobody can go back', () => {
  const { g, w } = friday(['trey', 'maisie', 'delphine']);
  w.go('maisie', 'cemetery'); w.go('delphine', 'free_hope'); w.act('delphine', 'hattie', 'talk');
  g.party.townies.remy.follow = 'stay';
  g.engine.disconnect(g.party, g.tokens.maisie);
  w.go('trey', 'town_square'); w.act('trey', 'exercises', 'use'); say(g, 'trey', 'Pick up the pencil.', 'Write it in. Go to Saturday.');
  for (const t of TOWNIE_IDS) assert.equal(g.party.townies[t].locationId, HERE, t);
  assert.deepEqual(Object.keys(g.party.talks), [], 'whatever they were saying on Friday is over');
  const back = g.as('trey', EV.TRAVEL, { locationId: 'town_square' });
  assert.equal(back.code, ERR.LOCKED); assert.match(back.message, /Saturday/);
  assert.equal(g.as('trey', EV.EXIT_USE, { exitId: 'to_town_square' }).code, ERR.LOCKED);
  g.engine.connect(g.party, g.tokens.maisie);
  assert.equal(g.view('maisie').locationId, HERE);
  assert.equal(g.view('trey').objective.id, 'trial');
});

test('a meeting nobody ever answered opens on Friday, and never on Saturday', () => {
  for (const state of ['pending', 'wait']) {
    const { g } = friday(['trey', 'remy']);
    if (state === 'wait') g.party.offers.trey = { state, clue: 'untouched_plate' };
    assert.equal(g.view('trey').offer.meeting.state, state);
    g.party.flags.saturday = true; g.engine.flush(g.party);
    assert.equal(g.view('trey').offer, null);
    assert.equal(g.as('trey', EV.OFFER_CHOOSE, { choice: 'take' }).code, ERR.WRONG_STATE);
  }
});

for (const n of [1, 2, 3, 4]) {
  const who = ['trey', 'maisie', 'remy', 'delphine'].slice(0, n);
  test(`${n} player${n > 1 ? 's' : ''}: a party with nothing gets there, and the town does it`, () => {
    const x = saturday(who); x.w.act(x.t, 'microphone', 'use');
    const heard = trial(x.g);
    for (const id of ['plate', 'nobody', 'standing', 'none', 'always', 'may_i', 'boards', 'pruitt', 'sit', 'he_walks']) assert.ok(heard.includes(id), id);
    assert.deepEqual(won(x.g), []); assert.equal(x.g.view(who[0]).objective.id, 'river');
    assert.ok(!x.g.view(who[0]).targets.some((y) => ['tolliver', 'pruitt', 'microphone'].includes(y.id)));
    assert.ok(x.g.view(who[0]).targets.some((y) => y.id === 'left_cane'));
  });
  test(`${n} player${n > 1 ? 's' : ''}: a party with everything gets every beat, and each townie carries one`, () => {
    const x = saturday(who, { ...FOUND, josie_called: true });
    x.g.party.board.deductions.push('wrong_walk', 'two_in_march');
    x.w.act(x.t, 'microphone', 'use');
    const seen = {};
    const heard = trial(x.g, (v, t) => { seen[node(x.g)] = t; return v.choices[0]; });
    for (const id of ['tapes', 'trial_tapes', 'walking', 'photo', 'bees', 'page', 'trial_names', 'eight', 'bag', 'fits', 'he_walks']) assert.ok(heard.includes(id), id);
    for (const [id, t] of [['tapes', 'delphine'], ['photo', 'maisie'], ['page', 'trey'], ['bag', 'remy']]) { assert.equal(talk.nodes[id].asks, t); if (who.includes(t)) assert.equal(seen[id], t); }
    assert.deepEqual(won(x.g), ['won_silver', 'won_gold']);
  });
  test(`${n} player${n > 1 ? 's' : ''}: all sixteen sets of who kept quiet, and all sixteen of who confessed`, () => {
    for (const set of SETS) for (const confessed of [false, true]) {
      const x = saturday(who, { ...FOUND, josie_called: true }, { taken: confessed ? [] : set });
      if (confessed) for (const t of set) { x.g.party.offers[t].state = 'confessed'; x.g.party.board.pins.push({ id: `offer_${t}`, by: t }); }
      x.w.act(x.t, 'microphone', 'use');
      const spoke = {};
      const heard = trial(x.g, (v, t) => { spoke[node(x.g)] = t; return v.choices[0]; });
      const kind = confessed ? 'stand_' : 'letter_';
      assert.deepEqual(heard.filter((id) => /^(letter|stand)_/.test(id)), set.map((t) => kind + t), `${set}`);
      for (const t of set) if (who.includes(t)) assert.equal(spoke[kind + t], t, 'only they answer it');
      assert.equal(heard.includes('none'), set.length === 0); assert.equal(heard.includes('enough'), set.length > 0);
      assert.deepEqual(won(x.g), confessed || !set.length ? ['won_silver', 'won_gold'] : ['won_silver']);
    }
  });
}

test('some read out and some standing up, in one trial', () => {
  const x = saturday(TOWNIE_IDS, {}, { taken: ['trey'] });
  x.g.party.offers.remy.state = 'confessed'; x.g.party.board.pins.push({ id: 'offer_remy', by: 'remy' });
  x.w.act(x.t, 'microphone', 'use');
  assert.deepEqual(trial(x.g).filter((id) => /^(letter|stand)_/.test(id)), ['letter_trey', 'stand_remy']);
});

test('a letter waits for its own townie: friends can suggest, and not answer, until they have waited long enough', () => {
  const x = begin(saturday(['trey', 'remy'], {}, { taken: ['remy'] })); const { g } = x;
  say(g, 'trey', ...NOTHING);
  assert.equal(node(g), 'letter_remy'); assert.equal(floor(g), 'remy');
  assert.ok(!labels(g, 'remy').includes('Let Remy answer.')); assert.ok(!labels(g, 'remy').some((l) => /118/.test(l)), 'he never found the counter');
  const took = g.as('trey', EV.TALK_FLOOR); assert.equal(took.code, ERR.NOT_FLOOR); assert.match(took.message, /Remy/);
  assert.equal(g.as('trey', EV.TALK_CHOOSE, { index: 0 }).code, ERR.NOT_FLOOR);
  assert.ok(g.as('trey', EV.TALK_SUGGEST, { index: 1 }).ok);
  g.advance(46000);
  assert.ok(g.as('trey', EV.TALK_FLOOR).ok); assert.deepEqual(labels(g, 'trey'), ['Let Remy answer.']);
  say(g, 'trey', 'Let Remy answer.'); assert.equal(node(g), 'remy_yes');
});

test('dropping out as their letter is read passes it on, and coming back in time gives it back', () => {
  const x = begin(saturday(['trey', 'remy'], {}, { taken: ['remy', 'maisie'] })); const { g } = x;
  say(g, 'trey', ...NOTHING); assert.equal(floor(g), 'remy');
  g.engine.disconnect(g.party, g.tokens.remy);
  assert.equal(floor(g), 'trey'); assert.deepEqual(labels(g, 'trey'), ['Let Remy answer.']);
  g.engine.connect(g.party, g.tokens.remy); assert.equal(floor(g), 'remy');
  g.engine.disconnect(g.party, g.tokens.remy);
  say(g, 'trey', 'Let Remy answer.', 'Go on.');
  assert.equal(node(g), 'letter_maisie'); assert.deepEqual(labels(g, 'trey'), ['Let Maisie answer.'], 'nobody plays her');
  assert.ok(g.as('trey', EV.TOWNIE_TAKE, { townieId: 'maisie' }).ok);
  assert.equal(floor(g), 'maisie'); say(g, 'maisie', "I'm printing that."); trial(g);
});

test('somebody who still has the note can say it out loud, at last', () => {
  for (const t of TOWNIE_IDS) {
    const { g } = begin(saturday([t], {}, { taken: [t] }));
    g.party.townies[t].notes.push(content.offers[t].clue);
    say(g, t, ...NOTHING);
    const c = letters.nodes[`letter_${t}`].choices.find((y) => JSON.stringify(y.if).includes('clue'));
    say(g, t, c.label); assert.equal(node(g), c.next);
  }
});

test('notes count from a pocket, pinned or not, whoever is talking', () => {
  const { g } = begin(saturday(TOWNIE_IDS)); const has = (t, id) => g.party.townies[t].notes.push(id);
  has('delphine', 'boat_tape'); has('maisie', 'limp_tape'); has('maisie', 'running_photo'); has('trey', 'minute_page'); has('remy', 'red_bead');
  assert.ok(show(g, 'delphine', 'boat_tape')); assert.equal(node(g), 'one_sunday');
  assert.ok(show(g, 'maisie', 'limp_tape')); assert.equal(node(g), 'tapes');
  say(g, 'delphine', 'Press the button.'); say(g, floor(g), 'Then where were you?');
  assert.ok(show(g, 'maisie', 'running_photo')); say(g, 'maisie', 'Pass it down the front row.', "That's how."); say(g, floor(g), 'Signed what?');
  assert.ok(show(g, 'trey', 'minute_page')); say(g, 'trey', 'Read it to them.'); assert.equal(node(g), 'alone'); say(g, 'trey', "That's why.");
  assert.ok(show(g, 'remy', 'red_bead')); say(g, 'remy', 'It came out of something. Hold still.'); assert.equal(node(g), 'fits');
});

test('it is never too late: every stand-in still leaves room for the real thing', () => {
  const { g, t } = begin(saturday(['trey'], { page_found: true }));
  g.party.townies.trey.notes.push('boat_tape', 'limp_tape', 'cut_garnet');
  say(g, t, 'Who saw him there?'); assert.ok(show(g, t, 'limp_tape')); assert.ok(show(g, t, 'boat_tape')); assert.equal(node(g), 'tapes');
  say(g, t, 'Let Delphine press it.', 'Then where were you?', "We can't show you that.", 'Go on.', 'Signed what?', 'Ask the Low Ground.', 'We found it.', 'Read it to them.', "That's why.", 'Ask Gideon what he found.');
  assert.ok(show(g, t, 'cut_garnet')); assert.equal(node(g), 'bag');
});

test('a wrong thing costs nothing, and nobody can walk out', () => {
  const { g, t } = begin(saturday(['trey'])); g.party.townies.trey.notes.push('salve_tins');
  for (let i = 0; i < 9; i++) assert.equal(show(g, t, 'salve_tins'), false);
  assert.equal(node(g), 'boat'); assert.equal(g.as(t, EV.TALK_LEAVE).ok, false);
});

test('the server can restart at any point, and they pick up where they were', () => {
  for (const flags of [{}, FOUND]) {
    const x = saturday(['trey', 'remy'], flags, { taken: ['remy', 'trey'] }); const { g, w } = x;
    const again = () => w.act('trey', 'tolliver', 'talk');
    again(); const order = [];
    for (let i = 0; i < 90 && !g.party.flags.trial_done; i++) {
      if (g.party.cutscene) { g.skipFilms(); continue; }
      restart(g); again(); order.push(node(g));
      const f = floor(g); g.as(f, EV.TALK_CHOOSE, { index: g.view(f).talk.choices[0].i }); g.skipFilms();
      const until = Object.keys(g.party.flags).length;
      for (let j = 0; j < 12 && node(g) && Object.keys(g.party.flags).length === until; j++) { const y = floor(g); g.as(y, EV.TALK_CHOOSE, { index: g.view(y).talk.choices[0].i }); g.skipFilms(); }
    }
    assert.ok(g.party.flags.trial_done, order.slice(-4).join());
  }
});
