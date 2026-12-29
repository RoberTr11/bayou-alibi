// E2.7, place 2: the clinic. Delphine hears a name, Remy finds the film under it, and Doc says what he heard.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';

const { films, doc } = content.talks;
const NAME = /alcide|guidry/i;
const FILM = /1981|screws|steel plate|treble hook/i;
const CRACK = doc.nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === 'heard_doc'));
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const say = (g, t, label) => {
  const c = g.view(t).talk.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};

function surgery(who, act = 2) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, act > 1 ? 'clinic' : 'town_square');
  return { g, w };
}
const listen = (w) => w.act('delphine', 'exam_table', 'look');
const openDrawer = (w) => { w.exit('remy', 'to_clinic_records'); w.act('remy', 'film_cabinet', 'use'); };
const pullFilm = (g) => { say(g, 'remy', 'G to L'); say(g, 'remy', 'GUIDRY, ALCIDE'); };
const askDoc = (g, w, t) => {
  w.act(t, 'doc_boudreaux', 'talk'); say(g, t, "It's about supper on Sunday.");
  while (g.view(t).talk.testimony.page !== CRACK) assert.ok(g.as(t, EV.TALK_PAGE, { dir: 1 }).ok);
  assert.ok(g.as(t, EV.TALK_PRESS).ok);
};

test('the clinic is shut in Act 1, and open from Act 2, back room and all', () => {
  const { g, w } = surgery(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_clinic' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /clock with no hands/);
  g.party.act = 2;
  for (const [exit, place] of [['to_clinic', 'clinic'], ['to_clinic_records', 'clinic_records'], ['to_clinic', 'clinic'], ['to_town_square', 'town_square']]) {
    w.exit('trey', exit);
    assert.equal(g.party.townies.trey.locationId, place);
  }
});

test('each of them finds something nobody else can, and is not overheard finding it', () => {
  const { g, w } = surgery(TOWNIE_IDS);
  for (const t of ['remy', 'maisie', 'trey']) w.act(t, 'exam_table', 'look');
  listen(w); listen(w); // the second look is said out loud
  assert.deepEqual(TOWNIE_IDS.filter((t) => knows(g, t, 'table_echo')), ['delphine']);
  for (const t of ['remy', 'maisie', 'trey']) assert.equal(NAME.test(screen(g, t)), false, `${t} must be told the name, not shown it`);
  for (const t of ['maisie', 'trey', 'delphine']) {
    w.exit(t, 'to_clinic_records');
    w.act(t, 'film_cabinet', 'look'); w.act(t, 'film_cabinet', 'use');
    assert.equal(g.view(t).talk, null, `${t} cannot open the drawer`);
  }
  openDrawer(w); pullFilm(g);
  assert.deepEqual(TOWNIE_IDS.filter((t) => knows(g, t, 'hip_film')), ['remy']);
  for (const t of ['maisie', 'trey', 'delphine']) {
    assert.ok(g.view(t).talk.outside);
    assert.equal(/AUG 1981|screws|steel plate/i.test(screen(g, t)), false, `${t} was sent the film`);
  }
});

test('the name is written only where it belongs, and never painted', () => {
  const strip = (o, ...keys) => ({ ...o, ...Object.fromEntries(keys.map((k) => [k, null])) });
  const elsewhere = {
    ...content, grids: null,
    talks: strip(content.talks, 'films'),
    clues: strip(content.clues, 'table_echo', 'hip_film'),
    deductions: strip(content.deductions, 'wrong_name'),
  };
  assert.equal(NAME.test(JSON.stringify(elsewhere)), false);
  assert.equal(NAME.test(films.outside + films.nodes.film.outside + films.nodes.drawer.text), false, 'nor does Remy\'s side give it away');
  assert.equal(NAME.test(fs.readFileSync(new URL('../public/js/art/scenesTown.js', import.meta.url), 'utf8')), false);
});

test('wrong drawers and wrong sleeves cost nothing but the walk back', () => {
  const { g, w } = surgery(['remy']);
  openDrawer(w);
  for (const d of ['A to F', 'M to Z']) { say(g, 'remy', d); say(g, 'remy', 'Back to the front of the drawer.'); }
  say(g, 'remy', 'G to L');
  for (const s of ['GUIDRY, ADELE', 'GUIDRY, ANTOINE', 'LEJEUNE, JUNIUS']) { say(g, 'remy', s); say(g, 'remy', 'Put it back straight.'); }
  assert.equal(knows(g, 'remy', 'hip_film'), false);
  say(g, 'remy', 'GUIDRY, ALCIDE'); say(g, 'remy', 'Put it back straight.');
  w.act('remy', 'film_cabinet', 'use');
  assert.equal(g.view('remy').talk.text, films.nodes.film.text, 'he does not have to find it twice');
});

test('Doc in the front room and the drawer in the back can both be open at once', () => {
  const { g, w } = surgery(TOWNIE_IDS);
  openDrawer(w);
  askDoc(g, w, 'trey');
  assert.ok(g.view('trey').talk.testimony && g.view('remy').talk);
  assert.equal(FILM.test(screen(g, 'trey')), false);
  pullFilm(g);
  for (const t of ['trey', 'maisie', 'delphine']) assert.ok(knows(g, t, 'heard_doc'), `${t} was in the room`);
  assert.equal(knows(g, 'remy', 'heard_doc'), false, 'Remy was in the back');
});

test('the notes say what was there, and leave the leap to the players', () => {
  for (const id of ['table_echo', 'hip_film']) {
    const c = content.clues[id];
    assert.ok(!c.stub && c.title.length < 28, id);
    assert.equal(/tolliver|limp|fake|heal|mended|lied|alibi/i.test(c.text), false, id);
  }
  assert.equal(/tolliver/i.test(content.deductions.wrong_name.text), false, 'the film names nobody, so he can still win on Thursday');
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 through the clinic, on foot`, () => {
    const g = localGame(['remy', 'delphine', 'trey', 'maisie'].slice(0, n));
    playAct1(g);
    const w = guide(g);
    w.go('trey', 'town_square');
    assert.equal(g.view('trey').targets.some((x) => x.id === 'doc_boudreaux'), false, 'Doc has left the Square');
    w.go('trey', 'clinic'); askDoc(g, w, 'trey');
    assert.ok(knows(g, 'trey', 'heard_doc'));
    g.as('trey', EV.TALK_LEAVE);
    w.act('trey', 'doc_boudreaux', 'talk');
    assert.equal(g.view('trey').talk.text, doc.nodes.after.text, 'he remembers you asked');
    say(g, 'trey', 'Another time.');
    w.go('delphine', 'clinic'); listen(w);
    w.go('remy', 'clinic'); openDrawer(w); pullFilm(g); say(g, 'remy', 'Put it back straight.');
    w.pin('table_echo'); w.pin('hip_film'); w.link('hip_film', 'table_echo');
    assert.ok(g.party.board.deductions.includes('wrong_name'));
    w.go('trey', 'town_square'); w.act('trey', 'tad', 'talk'); say(g, 'trey', content.talks.tad.nodes[g.party.talks.town_square.node].choices[0].label);
    const crack = content.talks.tad.nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === 'heard_tad'));
    while (g.view('trey').talk.testimony.page !== crack) g.as('trey', EV.TALK_PAGE, { dir: 1 });
    assert.ok(g.as('trey', EV.TALK_PRESS).ok); g.as('trey', EV.TALK_LEAVE);
    w.pin('heard_doc'); w.pin('heard_tad'); w.link('heard_doc', 'heard_tad');
    assert.equal(g.party.flags.nobody_saw, true, 'and Doc is one of the two who prove it');
  });
}
