// E2.7, place 1: Magnolia Rest. Maisie sees the cipher, Delphine sees the key, and no screen ever has both.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';

const MARK = /[▲△▼▽◆◇●○■□◐◑]/;
const RUN = /[▲△▼▽◆◇●○■□◐◑]{4,}/g; // a word in cipher
const KEY = /([▲△▼▽◆◇●○■□◐◑]) is ([A-Z])\b/g; // a line of the key
const { diary, general } = content.talks;
const WORDS = { first: 'NOTARY', second: 'DATE', third: 'DEED' };
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
/** Everything a browser has been sent: what it shows now, and every message on the way here. */
const screen = (g, token) => JSON.stringify([g.engine.view(g.party, token), g.inbox[token] ?? []]);
const now = (g, t) => JSON.stringify(g.view(t));
const say = (g, t, label) => {
  const c = g.view(t).talk.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};

function house(who) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  const w = guide(g);
  for (const t of who) w.go(t, 'magnolia_rest');
  return { g, w };
}
const openDiary = (g, w) => { w.exit('maisie', 'to_magnolia_library'); w.act('maisie', 'general_diary', 'use'); };
const openKey = (g, w) => { w.act('delphine', 'general', 'talk'); say(g, 'delphine', 'What are you writing, General?'); };
const solve = (g) => { say(g, 'maisie', 'Work on the first word.'); for (const word of Object.values(WORDS)) say(g, 'maisie', word); };

test('the drive is closed in Act 1, and open from Act 2', () => {
  const g = localGame(['trey']);
  g.as('trey', EV.PARTY_START); g.skipFilms();
  const w = guide(g);
  w.go('trey', 'town_square');
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_magnolia_rest' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /chain/);
  g.party.act = 2;
  for (const [exit, place] of [['to_magnolia_rest', 'magnolia_rest'], ['to_magnolia_library', 'magnolia_library'], ['to_magnolia_rest', 'magnolia_rest'], ['to_town_square', 'town_square']]) {
    w.exit('trey', exit);
    assert.equal(g.party.townies.trey.locationId, place);
  }
});

test('the key really does open the cipher, and every wrong word could have been right', () => {
  const key = Object.fromEntries([...general.nodes.key.text.matchAll(KEY)].map(([, m, l]) => [m, l]));
  assert.equal(new Set(Object.values(key)).size, Object.keys(key).length, 'one letter for each mark');
  const read = (s) => [...s].map((m) => key[m]).join('');
  assert.deepEqual(diary.nodes.page.text.match(RUN).map(read), Object.values(WORDS));
  for (const [node, word] of Object.entries(WORDS)) {
    assert.equal(read(diary.nodes[node].text.match(RUN)[0]), word);
    const options = diary.nodes[node].choices.map((c) => c.label).filter((l) => /^[A-Z]+$/.test(l));
    assert.equal(options.length, 4);
    for (const o of options) {
      assert.equal(o.length, word.length, o);
      assert.ok([...o].every((l) => Object.values(key).includes(l)), `${o} is spelled from the key, so the key alone does not rule it out`);
    }
  }
});

test('the marks are written in two conversations and nowhere else, so nobody can pin them side by side', () => {
  const elsewhere = { ...content, grids: null, talks: { ...content.talks, diary: null, general: null } };
  assert.equal(MARK.test(JSON.stringify(elsewhere)), false, 'no note, deduction, item or place may show a mark');
  assert.ok(diary.only === 'maisie' && general.only === 'delphine');
  for (const [talk, nodes] of [[diary, diary.nodes], [general, general.nodes]]) {
    assert.equal(MARK.test(talk.outside), false);
    for (const n of Object.values(nodes)) assert.equal(MARK.test(JSON.stringify({ ...n, text: '' })), false, 'marks only in the line itself: reads, choices and the outside line travel further');
  }
  assert.equal([...JSON.stringify(diary).matchAll(KEY)].length, 0);
  assert.equal(JSON.stringify(general).match(RUN), null);
  assert.equal(MARK.test(fs.readFileSync(new URL('../public/js/art/scenesTown.js', import.meta.url), 'utf8')), false, 'nor may the painting');
});

test('four players, both conversations open at once: one sees symbols, one sees the key, two see neither', () => {
  const { g, w } = house(TOWNIE_IDS);
  w.exit('trey', 'to_magnolia_library');
  openDiary(g, w); openKey(g, w); // Remy is on the porch with Delphine, Trey is in the library with Maisie
  assert.match(now(g, 'maisie'), RUN);
  assert.equal(now(g, 'delphine').match(KEY).length, 12);
  assert.equal(now(g, 'maisie').match(KEY), null);
  assert.equal(now(g, 'delphine').match(RUN), null);
  for (const t of ['remy', 'trey']) {
    assert.equal(MARK.test(screen(g, g.tokens[t])), false, `${t} must be told, not shown`);
    assert.ok(g.view(t).talk.outside);
  }
  solve(g);
  assert.equal(screen(g, g.tokens.maisie).match(KEY), null, 'Maisie was never sent the key');
  assert.equal(screen(g, g.tokens.delphine).match(RUN), null, 'Delphine was never sent the symbols');
});

test('whoever stands or swaps wherever, no view holds both halves', () => {
  for (const who of [['trey'], ['maisie'], ['delphine', 'maisie'], TOWNIE_IDS]) {
    const { g, w } = house(who);
    const check = (when) => { for (const token of Object.values(g.tokens)) { const v = JSON.stringify(g.engine.view(g.party, token)); assert.ok(!(v.match(RUN) && v.match(KEY)), `${who}: ${when}`); } };
    openKey(g, w); check('key open');
    openDiary(g, w); check('diary open');
    if (g.party.townies.delphine.locationId === 'magnolia_library') w.exit('delphine', 'to_magnolia_rest');
    openKey(g, w); check('key again');
    for (const t of TOWNIE_IDS) { if (who.length === 1) g.as(t, EV.TOWNIE_TAKE, { townieId: t }); check(`as ${t}`); }
    w.exit('delphine', 'to_magnolia_library'); check('both in the library');
    w.act('maisie', 'general_diary', 'use'); check('diary with Delphine beside her');
  }
});

test('each of them finds something nobody else can', () => {
  const { g, w } = house(TOWNIE_IDS);
  for (const t of ['remy', 'trey', 'maisie']) assert.equal(g.as(t, EV.ACT, { targetId: 'general', verb: 'talk' }).code, ERR.NOT_HERE, `${t} cannot see a ghost`);
  openKey(g, w); say(g, 'delphine', 'What happened here in 1867?');
  assert.deepEqual(TOWNIE_IDS.filter((t) => knows(g, t, 'general_flinch')), ['delphine']);
  say(g, 'delphine', 'Good day, General.');
  for (const t of ['remy', 'trey', 'delphine']) {
    w.exit(t, 'to_magnolia_library');
    w.act(t, 'general_diary', 'look'); w.act(t, 'general_diary', 'use');
    assert.equal(g.view(t).talk, null, `${t} cannot read it`);
  }
  openDiary(g, w); solve(g);
  assert.deepEqual(TOWNIE_IDS.filter((t) => knows(g, t, 'general_diary')), ['maisie']);
});

test('a wrong word costs nothing but the walk back to the top', () => {
  for (const [node, word] of Object.entries(WORDS)) for (const c of diary.nodes[node].choices.filter((x) => x.next && x.label !== word)) assert.equal(c.next, 'soup');
  const { g, w } = house(['maisie']);
  openDiary(g, w);
  say(g, 'maisie', 'Work on the first word.'); say(g, 'maisie', 'RODENT');
  assert.equal(knows(g, 'maisie', 'general_diary'), false);
  say(g, 'maisie', 'From the top.'); solve(g);
  assert.ok(knows(g, 'maisie', 'general_diary'));
  say(g, 'maisie', 'Close the book.');
  w.act('maisie', 'general_diary', 'use');
  assert.equal(g.view('maisie').talk.text, diary.nodes.solved.text, 'she does not have to do it twice');
});

test('the notes say what was seen, and leave the leap to the players', () => {
  for (const id of ['general_diary', 'general_flinch']) {
    const c = content.clues[id];
    assert.ok(c.title.length < 28, id);
    assert.equal(/forge|fake|bribe|tolliver|free hope|stole/i.test(c.text), false, id);
  }
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to the General's secret, on foot`, () => {
    const g = localGame(['maisie', 'delphine', 'trey', 'remy'].slice(0, n));
    playAct1(g);
    const w = guide(g);
    w.go('delphine', 'magnolia_rest');
    openKey(g, w); say(g, 'delphine', 'What happened here in 1867?'); say(g, 'delphine', 'Good day, General.');
    w.go('maisie', 'magnolia_rest'); openDiary(g, w); solve(g); say(g, 'maisie', 'Close the book.');
    w.pin('general_flinch'); w.pin('general_diary'); w.link('general_diary', 'general_flinch');
    assert.ok(g.party.board.deductions.includes('bought_date'));
  });
}
