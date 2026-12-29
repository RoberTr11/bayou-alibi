// Wednesday evening: the sheriff on row nine, thirteen years to the day. Optional, and gone by Thursday.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import * as dark from '../public/js/art/scenesDark.js';
import { brush } from '../public/js/art/kit.js';

const talk = content.talks.sheriff_tailgate;
const { dixie_drive_in: dixie, parish_jail: jail } = content.locations;
const desk = content.talks.sheriff.nodes;
const chair = jail.hotspots.find((h) => h.id === 'desk_chair');
const sees = (g, t, id) => g.view(t).targets.some((x) => x.id === id);
const say = (g, t, label) => {
  const c = g.view(t).talk?.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label);
};

/** Act 2, with everybody at the Drive-In and the jail already found. */
function wednesday(who, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, tray_seen: true }, flags);
  g.party.visited.push('town_square', 'parish_jail', 'plant_row', 'police_jury');
  return { g, w: guide(g) };
}

test('he is in exactly one place, whatever has happened', () => {
  for (const act of [1, 2, 3]) for (const back_room_done of [false, true]) for (const jury_signed of [false, true]) {
    if (act === 1 && (back_room_done || jury_signed)) continue;
    const { g, w } = wednesday(['remy', 'trey'], { back_room_done, jury_signed });
    g.party.act = act;
    w.go('trey', 'parish_jail');
    const evening = back_room_done && !jury_signed;
    const at = JSON.stringify({ act, back_room_done, jury_signed });
    assert.equal(sees(g, 'remy', 'sheriff_mouton'), evening, `Drive-In ${at}`);
    assert.equal(sees(g, 'trey', 'sheriff_mouton'), !evening, `jail ${at}`);
    assert.equal(sees(g, 'trey', 'desk_chair'), evening, `his chair ${at}`);
  }
});

test('he leaves for row nine after the back room, and the jail stops pretending he is there', () => {
  const { g, w } = wednesday(['trey', 'remy']);
  w.go('trey', 'parish_jail');
  w.act('trey', 'back_room_door', 'use'); g.skipFilms();
  assert.ok(sees(g, 'remy', 'sheriff_mouton'));
  const heard = () => g.got(g.tokens.trey, EV.SAY).at(-1).text;
  w.act('trey', 'payphone', 'use');
  assert.match(heard(), /rings and rings/);
  assert.equal(g.party.townies.trey.hold, null, 'there is nobody to keep on the line');
  w.act('trey', 'evidence_tray', 'look'); assert.doesNotMatch(heard(), /elbow/);
  w.act('trey', 'back_room_door', 'look'); assert.doesNotMatch(heard(), /Silhouettes/);
  w.act('trey', 'desk_chair', 'look'); assert.match(heard(), /row nine/);
  g.party.flags.jury_signed = true;
  w.act('trey', 'payphone', 'use');
  assert.equal(g.party.townies.trey.hold, 'sheriff_phone', 'back at his desk, he answers it');
});

test('somebody signs while he is still talking: it is Thursday, and the evening is over for everybody', () => {
  const { g, w } = wednesday(['remy', 'maisie', 'trey'], { back_room_done: true });
  g.party.townies.trey.notes.push('heard_wendell');
  w.act('remy', 'sheriff_mouton', 'talk'); say(g, 'remy', 'Are you all right, Sheriff?');
  assert.ok(g.view('maisie').talk);
  w.go('trey', 'police_jury'); w.act('trey', 'wendell', 'talk');
  for (const l of ['We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.']) say(g, 'trey', l);
  for (const t of ['remy', 'maisie']) { assert.equal(g.view(t).talk, null, t); assert.ok(!sees(g, t, 'sheriff_mouton'), t); }
  g.skipFilms();
  assert.equal(g.as('remy', EV.ACT, { targetId: 'sheriff_mouton', verb: 'talk' }).code, ERR.NOT_HERE);
});

test('a walk that ends after the signing finds nobody there', () => {
  const { g } = wednesday(['remy'], { back_room_done: true });
  assert.ok(g.as('remy', EV.ACT, { targetId: 'sheriff_mouton', verb: 'talk' }).ok);
  g.party.flags.jury_signed = true;
  g.advance(12000);
  assert.equal(g.view('remy').talk, null);
});

test('a talk left open at his desk closes when he gets up', () => {
  const { g, w } = wednesday(['remy']);
  w.go('remy', 'parish_jail'); w.act('remy', 'sheriff_mouton', 'talk');
  assert.match(g.view('remy').talk.text, /Go home/);
  g.party.flags.back_room_done = true;
  g.as('remy', EV.EMOTE_PLAY, { emote: 'wave' });
  assert.equal(g.view('remy').talk, null);
});

test('you can walk away from any line, come back, and miss nothing', () => {
  for (const [id, node] of Object.entries(talk.nodes)) {
    assert.ok(!node.mustFinish && node.choices.some((c) => c.next === null && !c.if && !c.once), id);
  }
  const { g, w } = wednesday(['delphine'], { back_room_done: true });
  const fresh = () => g.view('delphine').targets.find((x) => x.id === 'sheriff_mouton').fresh;
  assert.ok(fresh());
  w.act('delphine', 'sheriff_mouton', 'talk'); say(g, 'delphine', 'Are you all right, Sheriff?'); say(g, 'delphine', "What's the seventeenth?");
  assert.ok(g.as('delphine', EV.TALK_LEAVE).ok);
  assert.ok(!fresh());
  w.act('delphine', 'sheriff_mouton', 'talk');
  for (const l of ['What was she like?', 'What do you think happened?', 'Did you see her go?', 'And Gideon?', 'Goodnight, Sheriff.']) say(g, 'delphine', l);
  assert.equal(g.view('delphine').talk, null);
});

test('he does not get in the way of the speaker pole, and nobody needs him', () => {
  const pole = dixie.hotspots.find((h) => h.id === 'speaker_pole');
  const him = dixie.npcs.find((n) => n.id === 'sheriff_mouton');
  assert.ok(him.pos[0] + 21 < pole.rect[0], 'a tap on the pole must reach the pole');
  const elsewhere = JSON.stringify([content.objectives, content.deductions, content.votes, content.scripts]);
  assert.ok(!elsewhere.includes('tailgate_sat'));
  assert.doesNotMatch(JSON.stringify(talk), /"op": ?"(clue|giveItem)"/);
});

test('a save from before the scene still loads, on either side of it', () => {
  for (const jury_signed of [undefined, true]) {
    const { g } = wednesday(['remy'], { back_room_done: true });
    if (jury_signed) g.party.flags.jury_signed = true;
    Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
    g.engine.connect(g.party, g.tokens.remy);
    assert.equal(sees(g, 'remy', 'sheriff_mouton'), !jury_signed);
  }
});

test('he keeps the form to himself, and says nothing that waits for Act 3', () => {
  const him = dixie.npcs.find((n) => n.id === 'sheriff_mouton');
  const words = JSON.stringify([talk, him, chair, desk.desk_stopped, desk.desk_coffee]);
  assert.doesNotMatch(words, /\bform\b|nurs|school|lafayette|guardian|\bsign|\basked me|come to me|grateful/i);
  assert.doesNotMatch(words, /zelda|hargrove|tulsa|hayes|route book|ticket|garnet|loupe|taught|armand|drank/i);
});

test('each read belongs to one townie, and the truck has a painting', () => {
  const { g, w } = wednesday(TOWNIE_IDS, { back_room_done: true });
  w.act('trey', 'sheriff_mouton', 'talk'); say(g, 'trey', 'Are you all right, Sheriff?'); say(g, 'trey', "What's the seventeenth?");
  for (const t of TOWNIE_IDS) assert.deepEqual(g.view(t).talk.reads.map((r) => r.townieId), talk.nodes.josie.reads[t] ? [t] : [], t);
  let drawn = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => { drawn += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  dark.tailgate_truck(brush(ctx), false); assert.equal(drawn, 0);
  dark.tailgate_truck(brush(ctx), true); assert.ok(drawn > 0);
});

test('what he says afterwards depends on whether somebody stopped it, on the tailgate and at his desk', () => {
  for (const [tricks, evening, later] of [[{ cb_1033: true, breaker_tripped: true }, 'stopped', 'desk_stopped'], [{ cb_1033: true }, 'bandage', 'desk_coffee'], [{}, 'bandage', 'desk_coffee']]) {
    const { g, w } = wednesday(['trey'], tricks);
    const key = () => g.view('trey').talk.key.split(':')[1];
    w.go('trey', 'parish_jail'); w.act('trey', 'back_room_door', 'use'); g.skipFilms();
    w.go('trey', 'dixie_drive_in'); w.act('trey', 'sheriff_mouton', 'talk');
    say(g, 'trey', 'Are you all right, Sheriff?');
    assert.equal(g.view('trey').talk.choices.filter((c) => c.label === 'Is Gideon all right?').length, 1);
    say(g, 'trey', 'Is Gideon all right?'); assert.equal(key(), evening);
    say(g, 'trey', "What's the seventeenth?"); say(g, 'trey', 'Goodnight, Sheriff.');
    w.act('trey', 'sheriff_mouton', 'talk'); say(g, 'trey', 'Is Gideon all right?'); assert.equal(key(), evening, 'and he will say it again');
    say(g, 'trey', "We'll leave you be.");
    g.party.flags.jury_signed = true;
    w.go('trey', 'parish_jail'); w.act('trey', 'sheriff_mouton', 'talk'); assert.equal(key(), later);
  }
});

test('a back room nobody opened, or opened on Thursday night, still leaves him the right line', () => {
  const { g, w } = wednesday(['trey'], { jury_signed: true });
  const talkTo = () => { w.act('trey', 'sheriff_mouton', 'talk'); const { key } = g.view('trey').talk; say(g, 'trey', 'Goodbye.'); return key.split(':')[1]; };
  w.go('trey', 'parish_jail');
  assert.equal(talkTo(), 'wednesday');
  w.act('trey', 'back_room_door', 'use'); g.skipFilms();
  assert.equal(talkTo(), 'desk_coffee');
});

test('he never names a day at his desk, and never says what he did', () => {
  assert.doesNotMatch(JSON.stringify([desk.desk_stopped, desk.desk_coffee]), /wednesday|thursday|yesterday|today|tonight|this morning/i);
  const after = [desk.desk_stopped, desk.desk_coffee, talk.nodes.stopped, talk.nodes.bandage];
  assert.doesNotMatch(JSON.stringify(after), /blood|punch|slap|\bhit\b|\bbeat|sorry/i);
});
