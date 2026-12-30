// E3.1 Friday opens: for a new party, and for a save that was told the episode was over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { guide2, playAct2 } from './helpers/act2.js';
import { playAct3 } from './helpers/act3.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { brush } from '../public/js/art/kit.js';

const WALKERS = content.votes.act2_walker.options.map((o) => o.id);
const films = (g, id) => g.got(g.tokens.trey, EV.BEAT).filter((b) => b.scriptId === id).length;
const hears = (g, w, place, id, t = 'trey') => { w.go(t, place); w.act(t, id, 'talk'); const { key, text } = g.view(t).talk; g.as(t, EV.TALK_LEAVE); return { node: key.split(':')[1], text }; };

/** The town after the vote, everywhere found. `old` is a save from before Act 3 was written. */
function town({ who = ['trey', 'maisie'], paper = 'pruitt', act = 3, flags = {}, old = false } = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = old ? 2 : act;
  Object.assign(g.party.flags, { hired: true, gideon_open: true, gideon_met: true, act1_cane_done: 'sarge', act1_cane_sarge: true, jury_signed: true, jury_lost: true, act2_walker_done: paper, [`act2_walker_${paper}`]: true }, old ? { episode_over: true } : {}, flags);
  g.party.visited = Object.keys(content.locations);
  return { g, w: guide(g) };
}
function restored(g) {
  const save = JSON.parse(JSON.stringify(serialize(g.party)));
  Object.assign(g.party, hydrate(content, save));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
}

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can play from the first night to Friday, and it opens once`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct2(g);
    assert.equal(g.view('trey').objective.id, 'friday');
    playAct3(g, { until: 'order' }); // Saturday closes Friday, so this stops before it
    assert.equal(g.view('trey').objective.id, 'end');
    assert.equal(g.view('trey').ending, null);
    for (const place of ['dixie_drive_in', 'town_square', 'dixie_drive_in']) { guide(g).go('trey', place); g.skipFilms(); }
    assert.equal(films(g, 'act3_open'), 1);
  });
}

test('a finished Episode 2 save opens again in the Square or the Drive-In, wherever it was left, once', () => {
  for (const paper of WALKERS) for (const [left, first, second] of [['cemetery', 'town_square', 'dixie_drive_in'], ['town_square', 'dixie_drive_in', 'town_square'], ['dixie_drive_in', 'town_square', 'dixie_drive_in']]) {
    const { g, w } = town({ old: true, paper });
    for (const t of Object.values(g.party.townies)) t.locationId = left;
    restored(g);
    assert.match(g.view('trey').ending.title, /Episode 2/);
    assert.equal(g.view('trey').objective.id, 'paper', 'the screen should say how to get in');
    const seen = films(g, 'act3_open');
    w.go('trey', first);
    assert.deepEqual([g.party.act, g.party.flags.episode_over, g.party.cutscene?.id], [3, undefined, 'act3_open'], `${left} to ${first}`);
    assert.equal(g.view('trey').ending, null);
    g.skipFilms(); restored(g);
    w.go('trey', second); w.go('trey', first);
    assert.equal(films(g, 'act3_open') - seen, 1, 'Friday starts once');
    assert.equal(g.view('trey').objective.id, 'friday');
  }
});

test('nobody is let into Friday early, and walking about during the paper does not start it twice', () => {
  const { g, w } = town({ act: 2, flags: { act2_walker_done: undefined } });
  w.go('trey', 'cemetery'); w.go('trey', 'town_square'); w.go('trey', 'dixie_drive_in');
  assert.equal(g.party.act, 2);
  const b = town({ act: 2 }); // the vote is in, and the paper is on the screen
  b.w.go('trey', 'cemetery'); b.w.go('trey', 'town_square');
  assert.equal(b.g.party.act, 2, 'the paper opens Friday, not the door');
});

test('the paper gets a different answer from different people, by what it printed', () => {
  const said = Object.fromEntries(WALKERS.map((paper) => {
    const { g, w } = town({ paper });
    return [paper, { sarge: hears(g, w, 'old_landing', 'sarge').text, tad: hears(g, w, 'town_square', 'tad').text, ma: hears(g, w, 'delta_lady_saloon', 'ma').text, wendell: hears(g, w, 'police_jury', 'wendell').text }];
  }));
  const kinds = (who) => new Set(WALKERS.map((p) => said[p][who])).size;
  assert.deepEqual(['sarge', 'tad', 'ma', 'wendell'].map(kinds), [4, 2, 2, 2]);
});

test('any one of the four who read it is enough to move the day on', () => {
  for (const [place, id] of [['old_landing', 'sarge'], ['town_square', 'tad'], ['delta_lady_saloon', 'ma'], ['police_jury', 'wendell']]) {
    const { g, w } = town();
    assert.equal(g.view('trey').objective.id, 'friday');
    hears(g, w, place, id);
    assert.equal(g.view('trey').objective.id, 'claire', id);
  }
});

test('on Friday the sheriff is at his desk, whatever happened in the back room, and says so', () => {
  const nodes = [{}, { back_room_done: true }, { back_room_done: true, back_room_interrupted: true }].map((flags) => {
    const { g, w } = town({ flags });
    return hears(g, w, 'parish_jail', 'sheriff_mouton').node;
  });
  assert.deepEqual(nodes, ['friday', 'friday_coffee', 'friday_stopped']);
});

test('everybody still about has a Friday line, and an early headline from Wednesday never comes back', () => {
  const all = { back_room_done: true, supper_told: true, apron_on: true, odalie_back: true, salve_told: true, boots_told: true, banner_clean: true, banner_thanked: true };
  const { g, w } = town({ who: TOWNIE_IDS, flags: all });
  g.party.townies.delphine.notes.push('general_flinch');
  for (const [place, id, t] of [['parish_jail', 'gideon'], ['clinic', 'doc_boudreaux'], ['plant_row', 'earline'], ['botanica_back', 'odalie'], ['carnival_back', 'zelda'], ['village_porch', 'celestine'], ['village_porch', 'dale'], ['magnolia_rest', 'general', 'delphine']]) {
    assert.equal(hears(g, w, place, id, t).node, 'friday', id);
  }
  assert.ok(!g.view('trey').targets.some((x) => ['microphone', 'jury_public'].includes(x.id)));
  w.go('trey', 'police_jury');
  assert.deepEqual(g.view('trey').targets.map((x) => x.id).filter((id) => ['microphone', 'jury_public', 'tolliver', 'pruitt'].includes(id)), [], 'the crowd went home');
});

test('a party that rushed the Police Jury can do all the rest on Friday, the boat from nothing', () => {
  const g = localGame(['remy', 'delphine']);
  playAct1(g);
  const x = playAct2(g, { until: 'offers' });
  x.hear('heard_wendell');
  x.at('trey', 'police_jury', 'wendell', 'talk'); x.say('trey', 'We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.'); g.skipFilms();
  x.at('trey', 'police_jury', 'microphone', 'use'); x.say('trey', 'B.J. Tolliver killed Percy Landry.', "Here's what we've got.", "He did it. That's what we've got.", "We don't know how."); g.skipFilms();
  for (const p of Object.values(g.party.players)) g.send(p.token, EV.VOTE_CAST, { option: 'boo' });
  g.send(g.tokens.remy, EV.VOTE_CLOSE); g.skipFilms();
  const y = guide2(g);
  assert.deepEqual([g.party.act, y.usable('boat_tape'), y.did('safe_open'), y.usable('heard_ma'), y.usable('heard_doc'), y.usable('heard_tad')], [3, false, false, false, false, false]);
  playAct2(g);
  assert.ok(g.party.board.deductions.includes('wrong_walk') && g.party.board.deductions.includes('nobody_saw'));
  playAct3(g);
});

test('Friday gives nothing away, and nobody in it thinks it is Thursday', () => {
  const lines = Object.values(content.talks).flatMap((t) => Object.entries(t.nodes).filter(([id]) => /^fri/.test(id)).map(([, n]) => JSON.stringify([n.text, n.reads ?? '']))).concat(JSON.stringify([content.scripts.act3_open, content.objectives]));
  assert.ok(lines.length > 20);
  for (const l of lines) assert.doesNotMatch(l, /taught|photograph|garnet|loupe|partner|route book|Tulsa|Jo Hayes|second cane|different walk|the page\b|tonight|offer|accept/i, l);
  for (const l of lines.slice(0, -1)) assert.doesNotMatch(l, /Thursday/, l);
});

const showings = (g, id) => g.got(g.tokens.trey, EV.BEAT).filter((b) => b.scriptId === id && b.beat === 0).length;
/** One of them does a thing while the other is still walking over to do it too. Every film is then left to run. */
function both(g, targetId, verb, first) {
  g.as('maisie', EV.ACT, { targetId, verb });
  first();
  g.advance(12000);
  for (let i = 0; i < 200 && g.party.cutscene; i++) g.advance(5000);
}
test('two people who get to the sand together step off the tug once (E3.14, found by the monkey)', () => {
  const { g } = town({ flags: { saturday: true, trial_done: true, aboard: true, river_run: true } });
  g.as('trey', EV.EMOTE_PLAY, { emote: 'wave' }); // everybody is on the tug
  both(g, 'the_sand', 'use', () => g.as('trey', EV.ACT, { targetId: 'the_sand', verb: 'use' }));
  assert.ok(g.party.flags.on_bar);
  assert.equal(showings(g, 'step_off'), 1);
});

test('the sheriff rings her once, even if somebody else was on the way over to ask him (E3.14)', () => {
  const { g, w } = town({ flags: { book_given: true, form_found: true, book_shown: true, form_shown: true, josie_book: true } });
  const say = (label) => { const c = g.view('trey').talk.choices.find((y) => y.label === label); if (c) g.as('trey', EV.TALK_CHOOSE, { index: c.i }); return Boolean(c); };
  const ask = () => say('We came about Josie.') && say('Yes, sir.') && say("Somebody has the number. You'd have to ask her for it.");
  for (const t of ['trey', 'maisie']) w.go(t, 'parish_jail');
  g.as('maisie', EV.MOVE_TO, { x: 60, y: 330 }); g.advance(12000);
  w.act('trey', 'sheriff_mouton', 'talk');
  both(g, 'sheriff_mouton', 'talk', () => assert.ok(ask()));
  assert.ok(g.party.flags.josie_called);
  assert.ok(g.view('trey').talk, 'she got there while the phone was ringing');
  g.as('trey', EV.TALK_FLOOR); ask();
  for (let i = 0; i < 200 && g.party.cutscene; i++) g.advance(5000);
  assert.equal(showings(g, 'tulsa'), 1);
});

test('the film card has a painting', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  CARDS[content.scripts.act3_open.beats[0].cmds[0].art](brush(ctx), 1);
  assert.ok(calls > 20);
});
