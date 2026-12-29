// E2.5 Four honest witnesses: four testimonies, one mistake, and any two of them open "Nobody saw him".
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { hydrate, serialize } from '../game/state.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';

const WHO = ['ma', 'tad', 'doc', 'wendell'];
const supper = (id) => content.talks[id].nodes.supper;
const crackAt = (id) => supper(id).statements.findIndex((s) => s.press.effects?.some((e) => e.clue === `heard_${id}`));
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const pairs = WHO.flatMap((a, i) => WHO.slice(i + 1).map((b) => [a, b]));

/** Two friends in Act 2. Doc and Wendell get their rooms in E2.7, so conversations are started directly. */
function hearing(id, who = ['trey', 'remy']) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  g.party.talks[g.party.townies[who[0]].locationId] = { id, loc: g.party.townies[who[0]].locationId, node: 'supper', floor: who[0], floorAt: g.now(), page: 0, reply: null, patience: 4, suggest: {}, pressed: [] };
  return g;
}
const turnTo = (g, t, page) => { while (g.view(t).talk.testimony.page !== page) assert.ok(g.as(t, EV.TALK_PAGE, { dir: 1 }).ok); };

test('four statements each, the mistake is in a different place each time, three townies notice something', () => {
  for (const id of WHO) {
    assert.equal(supper(id).statements.length, 4, id);
    const readers = new Set(supper(id).statements.flatMap((s) => Object.keys(s.reads)));
    assert.ok(readers.size >= 3, `${id}: only ${[...readers]} notice anything`);
    for (const s of supper(id).statements) assert.ok(Object.keys(s.reads).length <= 2, `${id}.${s.id}: at most two reads`);
  }
  assert.equal(new Set(WHO.map(crackAt)).size, 4);
});

test('the same question opens every witness, and no other press does', () => {
  for (const id of WHO) {
    supper(id).statements.forEach((s, i) => {
      assert.equal(/did you see him/i.test(s.press.text), i === crackAt(id), `${id}.${s.id}`);
      const g = hearing(id);
      turnTo(g, 'trey', i);
      assert.ok(g.as('trey', EV.TALK_PRESS).ok);
      for (const t of ['trey', 'remy']) assert.equal(knows(g, t, `heard_${id}`), i === crackAt(id), `${id}.${s.id}: ${t}`);
    });
  }
});

test('the notes say heard, and leave the leap to the players', () => {
  for (const id of WHO) {
    const c = content.clues[`heard_${id}`];
    assert.ok(!c.stub && c.title.length < 28, id);
    assert.match(c.title, /heard/);
    assert.match(c.text, /heard/);
    assert.equal(/nobody saw|pruitt|fake|somebody else|alibi/i.test(c.text), false, id);
  }
});

test('any two of the four, tied together, open Nobody saw him', () => {
  for (const [a, b] of pairs) {
    const g = localGame(['trey', 'remy']);
    g.as('trey', EV.PARTY_START); g.skipFilms();
    g.party.townies.trey.notes.push(`heard_${a}`, `heard_${b}`);
    const w = guide(g);
    w.pin(`heard_${a}`); w.pin(`heard_${b}`); w.link(`heard_${b}`, `heard_${a}`);
    assert.equal(g.party.flags.nobody_saw, true, `${a} + ${b}`);
    assert.equal(g.view('trey').board.deductions.at(-1).title, 'Nobody saw him');
  }
});

test('it is one card, whichever two they tie, and a note cannot be tied to itself', () => {
  const g = localGame(['trey']);
  g.as('trey', EV.PARTY_START); g.skipFilms();
  g.party.board.pins = WHO.map((id) => ({ id: `heard_${id}`, by: 'trey', cb: false }));
  const tie = (a, b) => g.as('trey', EV.BOARD_LINK, { a: `heard_${a}`, b: `heard_${b}` });
  assert.notEqual(tie('doc', 'doc').hit, true);
  assert.equal(tie('doc', 'wendell').hit, true);
  assert.equal(tie('ma', 'tad').hit, false);
  assert.deepEqual(g.party.board.deductions, ['nobody_saw']);
  const old = serialize(g.party);
  old.board.deductions.push('nobody_saw_ma_doc');
  assert.deepEqual(hydrate(content, old).board.deductions, ['nobody_saw'], 'an older save still opens');
});

test('the pier, or another witness, can be put to them too; wrong guesses only cost patience', () => {
  for (const id of WHO) for (const [card, node] of [['two_places', 'pier'], [`heard_${WHO.find((w) => w !== id)}`, 'same']]) {
    const g = hearing(id);
    if (card === 'two_places') g.party.board.deductions.push(card); else g.party.townies.trey.notes.push(card);
    turnTo(g, 'trey', crackAt(id));
    assert.equal(g.as('trey', EV.TALK_PRESENT, { id: card }).hit, true, `${id} ${card}`);
    assert.equal(g.view('trey').talk.text, content.talks[id].nodes[node].text);
    assert.ok(knows(g, 'remy', `heard_${id}`));
  }
  const g = hearing('doc');
  g.party.townies.trey.notes.push('tad_stick');
  for (let i = 0; i < 4; i++) g.as('trey', EV.TALK_PRESENT, { id: 'tad_stick' });
  guide(g).talkOut('trey');
  assert.equal(g.view('trey').talk, null, 'shown the door, and free to walk back in');
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to Nobody saw him, on foot`, () => {
    const g = localGame(TOWNIE_IDS.slice(0, n));
    playAct1(g);
    const w = guide(g);
    const press = (id) => { turnTo(g, 'trey', crackAt(id)); assert.ok(g.as('trey', EV.TALK_PRESS).ok); assert.ok(knows(g, 'trey', `heard_${id}`)); g.as('trey', EV.TALK_LEAVE); };
    const ask = (place, id) => {
      w.act('trey', id, 'talk');
      assert.ok(g.as('trey', EV.TALK_CHOOSE, { index: 0 }).ok);
      assert.ok(g.view('trey').talk.testimony, `${id} in ${place} gives testimony`);
      press(id);
    };
    w.go('trey', 'town_square'); ask('town_square', 'tad');
    w.go('trey', 'old_landing'); w.exit('trey', 'to_delta_lady_saloon'); ask('delta_lady_saloon', 'ma');
    w.act('trey', 'ma', 'talk');
    assert.equal(g.view('trey').talk.text, content.talks.ma.nodes.after.text, 'she remembers you asked');
    w.talkOut('trey', (t) => t.choices.length - 1);
    w.pin('heard_tad'); w.pin('heard_ma'); w.link('heard_tad', 'heard_ma');
    assert.ok(g.party.board.deductions.includes('nobody_saw'));
  });
}
