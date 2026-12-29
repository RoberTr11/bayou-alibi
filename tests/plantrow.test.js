// E2.7, place 3: Plant Row and the Police Jury office. Trey sees the plate, Maisie reads the map, and Wendell says what he heard.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';

const { wendell, earline } = content.talks;
const PLATE = /blue rim|supper plate|gumbo and rice|spoon is clean/i;
const MAP = /vacant|approved|rubbed out|eraser/i;
const HOURS = /thirty-one|pawn|she was tired/i;
const RADIOS = /same nights|did the dishes|do the dishes/i;
const CRACK = wendell.nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === 'heard_wendell'));
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const only = (g, clue) => TOWNIE_IDS.filter((t) => knows(g, t, clue));
/** Everything a browser has been sent: what it shows now, and every message on the way here. */
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const say = (g, t, label) => {
  const c = g.view(t).talk.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};

function row(who, act = 2) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, act > 1 ? 'plant_row' : 'town_square');
  return { g, w };
}
const office = (who) => { const x = row(who); for (const t of who) x.w.exit(t, 'to_police_jury'); return x; };
const askWendell = (g, w, t) => {
  w.act(t, 'wendell', 'talk'); say(g, t, 'You were on the boat on Sunday.');
  while (g.view(t).talk.testimony.page !== CRACK) assert.ok(g.as(t, EV.TALK_PAGE, { dir: 1 }).ok);
  assert.ok(g.as(t, EV.TALK_PRESS).ok);
};

test('the road is closed in Act 1, and open from Act 2, office and all', () => {
  const { g, w } = row(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_plant_row' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /mosquitoes/);
  g.party.act = 2;
  for (const [exit, place] of [['to_plant_row', 'plant_row'], ['to_police_jury', 'police_jury'], ['to_plant_row', 'plant_row'], ['to_town_square', 'town_square']]) {
    w.exit('trey', exit);
    assert.equal(g.party.townies.trey.locationId, place);
  }
});

test('in the office, Trey and Maisie each find what the other three cannot, and nobody overhears', () => {
  const { g, w } = office(TOWNIE_IDS);
  for (const t of TOWNIE_IDS) for (const verb of ['look', 'use', 'take']) {
    if (t !== 'trey') w.act(t, 'filing_cabinet', verb);
    if (t !== 'maisie') w.act(t, 'renewal_map', verb);
  }
  assert.deepEqual([...only(g, 'untouched_plate'), ...only(g, 'riverfront_map')], []);
  for (let i = 0; i < 2; i++) { w.act('trey', 'filing_cabinet', 'look'); w.act('maisie', 'renewal_map', 'look'); } // the second look is said out loud
  w.act('trey', 'filing_cabinet', 'take');
  assert.deepEqual(only(g, 'untouched_plate'), ['trey']);
  assert.deepEqual(only(g, 'riverfront_map'), ['maisie']);
  assert.match(screen(g, 'trey'), PLATE);
  assert.match(screen(g, 'maisie'), MAP);
  for (const t of TOWNIE_IDS) {
    if (t !== 'trey') assert.equal(PLATE.test(screen(g, t)), false, `${t} must be told about the plate, not shown it`);
    if (t !== 'maisie') assert.equal(MAP.test(screen(g, t)), false, `${t} must be told about the map, not shown it`);
  }
});

test('on the street, Remy finds the time cards and Trey hears what the radios were for', () => {
  const { g, w } = row(TOWNIE_IDS);
  for (const t of ['maisie', 'trey', 'delphine']) { w.act(t, 'time_shack', 'look'); w.act(t, 'time_shack', 'use'); }
  assert.deepEqual(only(g, 'josie_hours'), []);
  w.act('remy', 'time_shack', 'use'); w.act('remy', 'time_shack', 'use');
  assert.deepEqual(only(g, 'josie_hours'), ['remy']);
  w.act('maisie', 'earline', 'talk'); // whoever does the asking, it is Trey who hears it
  say(g, 'maisie', 'Who lived in the end house?');
  assert.deepEqual(only(g, 'josie_radios'), ['trey']);
  for (const t of TOWNIE_IDS) {
    if (t !== 'remy') assert.equal(HOURS.test(screen(g, t)), false, `${t} was sent the cards`);
    if (t !== 'trey') assert.equal(RADIOS.test(screen(g, t)), false, `${t} was sent the rumor`);
  }
});

test('Trey can come late to Miss Earline and still hear it', () => {
  const { g, w } = row(['maisie', 'trey']);
  w.exit('trey', 'to_police_jury');
  w.act('maisie', 'earline', 'talk'); say(g, 'maisie', 'Who lived in the end house?');
  assert.equal(knows(g, 'trey', 'josie_radios'), false);
  g.as('maisie', EV.TALK_LEAVE);
  w.exit('trey', 'to_plant_row');
  w.act('trey', 'earline', 'talk'); say(g, 'trey', 'Who lived in the end house?');
  assert.ok(knows(g, 'trey', 'josie_radios'));
});

test('what happened in the end house is implied and never said', () => {
  const words = JSON.stringify([earline, content.locations.plant_row, content.clues.josie_radios, content.clues.josie_hours, content.deductions.josie_reasons]);
  assert.equal(/\bdrank|drunk\b|\bhit\b|\bbeat|bruise|shout|scream|\bbroke\b/i.test(words), false);
});

test('Wendell says it where he stands, to everyone in the room and nobody down the street', () => {
  const { g, w } = office(['trey', 'maisie', 'remy']);
  w.exit('remy', 'to_plant_row');
  askWendell(g, w, 'trey');
  assert.ok(knows(g, 'trey', 'heard_wendell') && knows(g, 'maisie', 'heard_wendell'));
  assert.equal(knows(g, 'remy', 'heard_wendell'), false);
  g.as('trey', EV.TALK_LEAVE);
  w.act('trey', 'wendell', 'talk');
  assert.equal(g.view('trey').talk.text, wendell.nodes.after.text, 'he remembers you asked');
});

test('the notes say what was there, and leave the leap to the players', () => {
  for (const id of ['untouched_plate', 'riverfront_map', 'josie_hours', 'josie_radios']) {
    const c = content.clues[id];
    assert.ok(!c.stub && !c.later && !/placeholder/i.test(c.text) && c.title.length < 28, id);
    assert.equal(/tolliver|pruitt|alibi|forge|fake|lied|because/i.test(c.text), false, id);
  }
});

test('the paintings keep Trey\'s plate and Maisie\'s small print to themselves', () => {
  const src = fs.readFileSync(new URL('../public/js/art/scenesTown.js', import.meta.url), 'utf8');
  assert.equal(/vacant|approved|gumbo|supper plate|mouton/i.test(src), false);
});

test('any two pieces of Josie make one card, whichever two they tie', () => {
  for (const [a, b] of [['josie_echo', 'josie_hours'], ['josie_echo', 'josie_radios'], ['josie_hours', 'josie_radios']]) {
    const { g, w } = row(TOWNIE_IDS);
    for (const [t, id] of [['delphine', 'josie_echo'], ['remy', 'josie_hours'], ['trey', 'josie_radios']]) g.party.townies[t].notes.push(id);
    w.pin(a); w.pin(b); w.link(a, b);
    assert.ok(g.party.board.deductions.includes('josie_reasons'), `${a} + ${b}`);
  }
});

test('nothing the story needs hangs on the two notes Tolliver pays for here', () => {
  assert.equal(content.offers.trey.clue, 'untouched_plate');
  assert.equal(content.offers.maisie.clue, 'heard_wendell');
  assert.match(content.offers.trey.pitch.join(' '), /plate down on Plant Row/, 'and the plate is where he says it is');
  for (const id of ['cold_supper', 'josie_reasons']) assert.ok(!content.deductions[id].needed, id);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 through Plant Row, on foot`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct1(g);
    const w = guide(g);
    w.go('trey', 'plant_row');
    w.act('trey', 'earline', 'talk'); say(g, 'trey', 'Who lived in the end house?'); g.as('trey', EV.TALK_LEAVE);
    w.exit('trey', 'to_police_jury');
    w.act('trey', 'filing_cabinet', 'look');
    askWendell(g, w, 'trey'); g.as('trey', EV.TALK_LEAVE);
    w.go('maisie', 'police_jury'); w.act('maisie', 'renewal_map', 'look');
    w.go('remy', 'plant_row'); w.act('remy', 'time_shack', 'use');
    for (const [t, id] of [['trey', 'untouched_plate'], ['trey', 'heard_wendell'], ['trey', 'josie_radios'], ['maisie', 'riverfront_map'], ['remy', 'josie_hours']]) assert.ok(knows(g, t, id), `${t} should have ${id}`);
    w.pin('heard_wendell'); w.pin('untouched_plate'); w.link('untouched_plate', 'heard_wendell');
    assert.ok(g.party.board.deductions.includes('cold_supper'));
    w.pin('josie_hours'); w.pin('josie_radios'); w.link('josie_hours', 'josie_radios');
    assert.ok(g.party.board.deductions.includes('josie_reasons'));
    w.pin('riverfront_map');
    // and one more witness, from the clinic, to close the ring
    w.go('trey', 'clinic'); w.act('trey', 'doc_boudreaux', 'talk'); say(g, 'trey', "It's about supper on Sunday.");
    const crack = content.talks.doc.nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === 'heard_doc'));
    while (g.view('trey').talk.testimony.page !== crack) g.as('trey', EV.TALK_PAGE, { dir: 1 });
    assert.ok(g.as('trey', EV.TALK_PRESS).ok); g.as('trey', EV.TALK_LEAVE);
    w.pin('heard_doc'); w.link('heard_doc', 'heard_wendell');
    assert.equal(g.party.flags.nobody_saw, true, 'and Wendell is one of the two who prove it');
  });
}
