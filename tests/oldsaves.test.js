// Saves made by the code that was online before Act 3 (commit 4d8a727, on origin/main in December 2026). A party that was
// halfway through when we deployed must be able to restore and reach the last card. Never remake these with newer code:
// that they are old is the point. See docs/TESTING.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { FRIDAY, playAct3 } from './helpers/act3.js';
import { atTheEnd } from './helpers/ends.js';
import { restore } from './helpers/monkey.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate } from '../game/state.js';

const dir = new URL('./fixtures/episode2/', import.meta.url);
const load = (name) => JSON.parse(fs.readFileSync(new URL(`${name}.json`, dir), 'utf8'));
const who = (save) => Object.values(save.players).map((p) => p.townieId);

/** What each save was in the middle of, so that nobody can swap one for something easier. */
const SAVES = {
  act1_scene: { act: 1, players: 1, is: (s) => s.townies.trey.hold === 'sheriff_phone' },
  act1_ballot: { act: 1, players: 2, is: (s) => s.vote.id === 'act1_cane' && !s.vote.result },
  act2_heist: { act: 2, players: 2, is: (s) => s.townies.trey.hold === 'cards' && s.townies.remy.hold === 'davit' && s.offers.remy.state === 'taken' },
  act2_film: { act: 2, players: 3, is: (s) => s.cutscene.id === 'jury_vote' && s.cutscene.beat === 3 },
  act2_ballot: { act: 2, players: 4, is: (s) => s.vote.id === 'act2_walker' && !s.vote.result },
  act2_over: { act: 2, players: 4, is: (s) => s.flags.episode_over },
};

for (const [name, want] of Object.entries(SAVES)) {
  test(`old save ${name}: nothing is lost, and it reaches the last card`, () => {
    const save = load(name);
    assert.deepEqual([save.act, who(save).length], [want.act, want.players]);
    assert.ok(want.is(save), 'the save should be in the middle of something');

    const back = hydrate(content, save);
    for (const key of ['act', 'flags', 'states', 'visited', 'once', 'board', 'offers', 'vote', 'cutscene', 'queue']) assert.deepEqual(back[key], save[key], key);
    for (const t of TOWNIE_IDS) for (const key of ['locationId', 'inventory', 'notes', 'hold', 'follow']) assert.deepEqual(back.townies[t][key], save.townies[t][key], `${t} ${key}`);

    for (const options of [{}, { skip: FRIDAY }]) { // the long way round, and straight there
      const g = restore(localGame(who(save)), save);
      if (save.flags.episode_over) { // the film that opens Friday plays as they walk into the Square
        assert.match(g.view(who(save)[0]).ending.title, /Episode 2/);
        guide(g).go('trey', 'town_square');
        assert.equal(g.party.cutscene?.id, 'act3_open');
        g.skipFilms();
      }
      playAct3(g, options);
      atTheEnd(g);
    }
  });
}

test('an old save picks its film up at the beat it had got to', () => {
  const save = load('act2_film');
  const g = restore(localGame(who(save)), save);
  for (const token of Object.keys(save.players)) assert.equal(g.got(token, EV.BEAT).at(-1).beat, 3);
});
