// E3.2 Claire and the VHS: everybody sees the tape, and only Delphine sees who came to watch it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { brush } from '../public/js/art/kit.js';
import * as dark from '../public/js/art/scenesDark.js';

const { claire, ghost_tape: tape, green_ghost: grave } = content.talks;
const film = content.scripts.quiz_show;
const HOME = 'dixie_drive_in';
const sees = (g, t, id) => g.view(t).targets.find((x) => x.id === id);
const key = (g, t) => g.view(t).talk?.key.split(':')[1];
const say = (g, t, label) => {
  const c = g.view(t).talk?.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label);
};

/** Friday, with everybody at the Drive-In and everywhere found. */
function friday(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 3;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, ghost_met: true, shard_1: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true }, flags);
  g.party.visited = Object.keys(content.locations);
  return { g, w: guide(g) };
}
function play(g, w, t = 'trey') { w.act(t, 'claire', 'talk'); say(g, t, "What's on the tape?"); say(g, t, 'Play it for us.'); }

test('she comes on Friday and not before, and the projector comes with her', () => {
  for (const act of [1, 2, 3]) {
    const { g } = friday(['trey']);
    g.party.act = act;
    for (const id of ['claire', 'projector']) assert.equal(Boolean(sees(g, 'trey', id)), act === 3, `${id}, act ${act}`);
  }
});

for (const told of [true, false]) {
  test(`Percy watches himself, and only Delphine knows (${told ? 'told' : 'not told'} in Act 1)`, () => {
    const { g, w } = friday(TOWNIE_IDS, told ? { percy_told: true } : {});
    assert.ok(!sees(g, 'delphine', 'green_ghost'), 'he is not here until the tape is');
    play(g, w); g.skipFilms();
    for (const t of TOWNIE_IDS) {
      assert.equal(Boolean(sees(g, t, 'green_ghost')), t === 'delphine', t);
      assert.equal(Boolean(sees(g, t, 'gravel')), t !== 'delphine', t);
    }
    w.act('delphine', 'green_ghost', 'talk');
    assert.equal(key(g, 'delphine'), told ? 'told' : 'untold');
    for (let i = 0; i < 12 && g.view('delphine').talk; i++) {
      const hers = g.view('delphine').talk;
      for (const t of ['remy', 'maisie', 'trey']) {
        const theirs = g.view(t).talk;
        assert.ok(theirs.outside && theirs.choices.length === 0 && theirs.reads.length === 0 && theirs.others.length === 0, t);
        assert.equal(theirs.speaker, 'delphine');
        assert.ok(!JSON.stringify([g.view(t), g.inbox[g.tokens[t]]]).includes(JSON.stringify(hers.text).slice(1, -1)), `${t} can hear him`);
      }
      say(g, 'delphine', hers.choices[0].label);
    }
    assert.ok(g.party.flags.percy_home);
    assert.equal(Boolean(g.party.flags.percy_told), told, 'nobody tells him here');
  });
}

test('he is in one place at a time, and he goes home', () => {
  const { g, w } = friday(['delphine', 'trey']);
  const where = () => {
    const out = [];
    for (const place of [HOME, 'cemetery']) { w.go('delphine', place); w.go('trey', place); if (sees(g, 'delphine', 'green_ghost')) out.push(place); assert.equal(Boolean(sees(g, 'trey', place === HOME ? 'gravel' : 'cold_spot')), out.includes(place), `cold at ${place}`); }
    w.go('delphine', HOME); w.go('trey', HOME);
    return out;
  };
  assert.deepEqual(where(), ['cemetery']);
  play(g, w); g.skipFilms();
  assert.deepEqual(where(), [HOME]);
  w.act('delphine', 'green_ghost', 'talk'); say(g, 'delphine', "I'll give you a minute.");
  assert.deepEqual(where(), [HOME], 'he waits');
  w.act('delphine', 'green_ghost', 'talk'); w.talkOut('delphine');
  assert.deepEqual(where(), ['cemetery']);
  w.go('delphine', 'cemetery'); w.act('delphine', 'green_ghost', 'talk'); w.talkOut('delphine');
  assert.ok(g.party.townies.delphine.notes.includes('ghost_remembers'), "Wednesday's work can still be done");
});

test('if she is talking to him in the graveyard when the tape starts, that conversation ends', () => {
  const { g, w } = friday(['delphine', 'trey']);
  w.go('delphine', 'cemetery'); w.act('delphine', 'green_ghost', 'talk');
  assert.ok(g.view('delphine').talk);
  play(g, w);
  assert.equal(g.view('delphine').talk, null);
  g.skipFilms();
  assert.ok(!sees(g, 'delphine', 'green_ghost'));
});

test('the tape plays once, for everybody, and a save in the middle of it loses nothing', () => {
  const { g, w } = friday(['trey', 'delphine']);
  play(g, w);
  const beats = (t) => g.got(g.tokens[t], EV.BEAT).filter((b) => b.scriptId === 'quiz_show' && b.beat === 0);
  assert.equal(beats('trey').length, 1);
  assert.match(JSON.stringify(beats('delphine')[0]), /speaker poles/);
  assert.doesNotMatch(JSON.stringify(beats('trey')[0]), /speaker poles|same face/i, 'only she sees him in the film');
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
  g.skipFilms();
  w.act('trey', 'claire', 'talk');
  assert.equal(key(g, 'trey'), 'after');
  assert.ok(g.party.townies.trey.notes.includes('corrected_things'));
  assert.ok(sees(g, 'delphine', 'green_ghost'));
});

test('everybody there comes away knowing he corrected things, and it does not say where to look', () => {
  const { g, w } = friday();
  play(g, w); g.skipFilms();
  for (const t of TOWNIE_IDS) assert.ok(g.party.townies[t].notes.includes('corrected_things'), t);
  const c = content.clues.corrected_things;
  assert.ok(c.title.length < 28 && c.act === 3);
  assert.doesNotMatch(c.text, /monument|statue|inscription|the page\b/i);
});

test('nobody says his name where he could hear it, nobody tells Claire, and there are no fun facts', () => {
  const lines = (nodes) => Object.values(nodes).map((n) => JSON.stringify([n.text, n.outside, n.choices.map((c) => c.label)]));
  for (const l of [...lines(claire.nodes), ...lines(tape.nodes), JSON.stringify(film)]) assert.doesNotMatch(l, /percy|percival/i, l);
  for (const l of lines(claire.nodes)) assert.doesNotMatch(l, /ghost|he's here|speaker pole|gravel/i, l);
  assert.doesNotMatch(JSON.stringify([tape, claire, film]), /fun fact|vermont/i);
  const here = content.locations[HOME];
  const aloud = [here.npcs.find((n) => n.id === 'green_ghost'), here.hotspots.find((h) => h.id === 'gravel')].map((x) => JSON.stringify([x.look, x.talk]));
  for (const l of aloud) assert.doesNotMatch(l, /ghost(?!_)|percy|cardigan/i, 'Claire is standing right there');
  assert.ok(grave.while && tape.while);
});

test('nobody explains the joke, and nothing here gives away the rest of Friday', () => {
  const words = JSON.stringify([claire, tape, film, content.clues.corrected_things]);
  assert.doesNotMatch(words, /1841|1867|free hope|forge|humiliat|embarrass|ashamed|never spoke/i);
  assert.doesNotMatch(words, /tolliver|pruitt|garnet|monument|murder|killed/i);
});

test('a party that never talks to her is not held up, and neither is one already standing there', () => {
  const { g, w } = friday(['trey']);
  const goal = () => g.view('trey').objective.id;
  assert.equal(goal(), 'claire');
  w.go('trey', 'town_square'); w.go('trey', HOME);
  assert.notEqual(goal(), 'claire', 'seeing her is enough');
  const b = friday(['trey']);
  b.w.act('trey', 'claire', 'talk'); say(b.g, 'trey', "We'll come back.");
  assert.notEqual(b.g.view('trey').objective.id, 'claire');
  b.w.act('trey', 'claire', 'talk');
  assert.equal(key(b.g, 'trey'), 'tape', 'she only introduces herself once');
  assert.ok(!JSON.stringify([content.deductions, content.votes]).includes('corrected_things'));
});

test('one player can watch it as Trey and then as Delphine', () => {
  const g = localGame(['trey']);
  const x = playAct3(g, { until: 'claire' });
  assert.ok(x.did('quiz_shown') && x.did('percy_home') && x.usable('corrected_things'));
});

test('she, the projector and the poles can all be tapped, and everything has a painting', () => {
  const { npcs, hotspots, props } = content.locations[HOME];
  const him = npcs.find((n) => n.id === 'green_ghost').pos[0];
  const her = npcs.find((n) => n.id === 'claire').pos[0];
  const rect = (id) => hotspots.find((h) => h.id === id).rect;
  assert.ok(him - 21 > rect('speaker_pole')[0] + rect('speaker_pole')[2]);
  assert.ok(her - 21 > rect('projector')[0] + rect('projector')[2] && her + 21 < rect('speaker_pole')[0]);
  assert.ok(props.some((p) => p.openWhen === 'projector'));
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  dark.tape_projector(brush(ctx), false); assert.equal(calls, 0);
  dark.tape_projector(brush(ctx), true); assert.ok(calls > 0);
  for (const c of film.beats.flatMap((b) => b.cmds).filter((y) => y.op === 'card')) { calls = 0; CARDS[c.art](brush(ctx), 1); assert.ok(calls > 20, c.art); }
});
