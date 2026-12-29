// E2.9 What the ghost remembers: Delphine's alone, and it costs Percy his fun facts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';

const GHOST = /sunday week|come alone|fix it quietly|nine days/i;
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const only = (g, clue) => TOWNIE_IDS.filter((t) => knows(g, t, clue));
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const say = (g, t, label) => {
  const c = g.view(t).talk?.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};

for (const told of [true, false]) {
  test(`Percy remembers the invitation, and only Delphine hears it (${told ? 'told' : 'not told'} in Act 1)`, () => {
    const g = localGame(TOWNIE_IDS);
    const w = guide(g);
    g.as('remy', EV.PARTY_START); g.skipFilms();
    Object.assign(g.party.flags, { ghost_met: true, shard_1: true, ...(told && { percy_told: true }) });
    g.party.act = 2;
    for (const t of TOWNIE_IDS) w.go(t, 'cemetery');
    assert.ok(g.view('delphine').targets.find((x) => x.id === 'green_ghost').fresh);
    w.act('delphine', 'green_ghost', 'talk');
    assert.equal(/fun fact/i.test(g.view('delphine').talk.text), !told, 'being told has already cost him that');
    say(g, 'delphine', told ? 'Take your time.' : 'Tell me.'); say(g, 'delphine', 'What did he say?');
    assert.deepEqual(only(g, 'ghost_remembers'), ['delphine']);
    say(g, 'delphine', 'And you went.');
    assert.match(g.view('delphine').talk.text, told ? /on time/ : /You might have said/);
    w.talkOut('delphine');
    w.act('delphine', 'green_ghost', 'talk');
    assert.doesNotMatch(g.view('delphine').talk.text, /fun fact/i);
    for (const t of TOWNIE_IDS) assert.equal(GHOST.test(screen(g, t)), t === 'delphine', t);
    const c = content.clues.ghost_remembers;
    assert.ok(!c.stub && c.title.length < 28); assert.doesNotMatch(c.text, /tolliver|percy|killed|murder|trap/i);
    assert.ok(!Object.values(content.deductions).some((d) => d.needed && (d.links ?? d.linksAny).includes('ghost_remembers')));
  });
}

test('if she took the train ticket, the note stays in her pocket, and the tapes still tie together', () => {
  const g = localGame(['delphine', 'maisie']);
  const w = guide(g);
  g.as('delphine', EV.PARTY_START); g.skipFilms();
  Object.assign(g.party.flags, { ghost_met: true, shard_1: true });
  g.party.act = 2;
  assert.ok(g.as('delphine', EV.OFFER_CHOOSE, { choice: 'take' }).ok);
  w.go('delphine', 'cemetery'); w.act('delphine', 'green_ghost', 'talk'); w.talkOut('delphine');
  assert.ok(knows(g, 'delphine', 'ghost_remembers'));
  w.go('delphine', 'dixie_drive_in');
  assert.equal(g.as('delphine', EV.CLUE_PIN, { clueId: 'ghost_remembers', via: 'hand' }).ok, false);
  g.party.townies.maisie.notes.push('limp_tape', 'boat_tape');
  w.pin('limp_tape'); w.pin('boat_tape'); w.link('limp_tape', 'boat_tape');
  assert.ok(g.party.board.deductions.includes('wrong_walk'));
});
