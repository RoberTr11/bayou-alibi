// E2.10 The Police Jury: the party is right, says so out loud, and loses. Then the second ballot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, TOWNIE_IDS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { CARDS } from '../public/js/art/cards.js';
import { jury_session as crowd } from '../public/js/art/scenesBoat.js';
import { brush } from '../public/js/art/kit.js';

const { wendell, police_jury: session } = content.talks;
const { jury_vote: vote, jury_open: open, headline_friday: paper } = content.scripts;
const CRACK = wendell.nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === 'heard_wendell'));
const flags = (g) => g.party.flags;
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
const say = (g, t, label) => {
  const c = g.view(t).talk?.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, label);
};
const hearWendell = (g, w, t) => {
  w.act(t, 'wendell', 'talk'); say(g, t, 'You were on the boat on Sunday.');
  while (g.view(t).talk.testimony.page !== CRACK) assert.ok(g.as(t, EV.TALK_PAGE, { dir: 1 }).ok);
  assert.ok(g.as(t, EV.TALK_PRESS).ok); assert.ok(g.as(t, EV.TALK_LEAVE).ok);
};
const sign = (g, w, t) => {
  w.act(t, 'wendell', 'talk');
  for (const l of ['We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.']) say(g, t, l);
};
const accuse = (g, w, t) => { w.act(t, 'microphone', 'use'); say(g, t, 'B.J. Tolliver killed Percy Landry.'); };
const lose = (g, t, last = "We don't know how.") => { say(g, t, "Here's what we've got."); say(g, t, "He did it. That's what we've got."); say(g, t, last); };
const cast = (g, t, option) => assert.ok(g.send(g.tokens[t], EV.VOTE_CAST, { option }).ok);
const sees = (g, t, id) => g.view(t).targets.some((x) => x.id === id);

function office(who) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 2;
  const w = guide(g);
  for (const t of who) { w.go(t, 'plant_row'); w.exit(t, 'to_police_jury'); }
  return { g, w };
}
function inSession(who) { const x = office(who); hearWendell(x.g, x.w, who[0]); sign(x.g, x.w, who[0]); x.g.skipFilms(); return x; }
function ballot(who) { const x = inSession(who); accuse(x.g, x.w, who[0]); lose(x.g, who[0]); x.g.skipFilms(); return x; }

test('the office is empty until somebody signs, and signing is always a second thought', () => {
  const { g, w } = office(['trey']);
  for (const id of ['microphone', 'jury_public', 'tolliver', 'pruitt']) assert.ok(!sees(g, 'trey', id), id);
  hearWendell(g, w, 'trey');
  w.act('trey', 'wendell', 'talk'); say(g, 'trey', 'We want to speak on Thursday.'); say(g, 'trey', 'Pick up the pencil.');
  assert.match(g.view('trey').talk.text, /Thursday night.*will keep/);
  say(g, 'trey', 'Put the pencil down.');
  assert.ok(!flags(g).jury_signed);
  sign(g, w, 'trey');
  assert.equal(g.party.cutscene.id, 'jury_open'); g.skipFilms();
  for (const id of ['microphone', 'jury_public', 'tolliver', 'pruitt']) assert.ok(sees(g, 'trey', id), id);
});

test('nobody can lose the way in: thrown out, bought off, or late to the room', () => {
  const { g, w } = office(['maisie', 'remy']);
  w.act('maisie', 'wendell', 'talk'); say(g, 'maisie', 'You were on the boat on Sunday.');
  for (let i = 0; i < 9 && g.view('maisie').talk.testimony; i++) g.as('maisie', EV.TALK_PRESENT, { id: (g.party.townies.maisie.notes[0] ??= 'red_bead') });
  say(g, 'maisie', 'Go.');
  g.party.offers.maisie = { state: 'taken', clue: 'heard_wendell' };
  w.exit('remy', 'to_plant_row');
  hearWendell(g, w, 'maisie');
  w.exit('remy', 'to_police_jury');
  hearWendell(g, w, 'remy'); // he missed it, and can still ask for himself
  sign(g, w, 'maisie');
  assert.ok(flags(g).jury_signed);
});

test('every last word is true, and every one of them loses', () => {
  const ends = session.nodes.how.choices;
  assert.equal(ends.length, 4);
  for (const { label } of ends) {
    const { g, w } = inSession(['trey']);
    g.party.board.deductions.push('stopped_limping', 'wrong_name');
    accuse(g, w, 'trey'); lose(g, 'trey', label);
    assert.ok(vote.beats[0].cmds[1].options[flags(g).jury_said], label);
    assert.match(JSON.stringify(g.got(g.tokens.trey, EV.BEAT).at(-1)), /Tolliver/, 'he answers what they said');
    assert.equal(g.party.vote, null);
    g.skipFilms();
    assert.equal(flags(g).jury_lost, true);
    assert.equal(g.party.vote.id, 'act2_walker');
    assert.ok(!sees(g, 'trey', 'microphone'));
  }
});

test('a party with nothing on the board still has two things to say', () => {
  const { g, w } = inSession(['remy']);
  accuse(g, w, 'remy'); say(g, 'remy', "Here's what we've got.");
  assert.deepEqual(labels(g, 'remy'), ["He did it. That's what we've got."]);
  say(g, 'remy', "He did it. That's what we've got.");
  assert.deepEqual(labels(g, 'remy'), ['Ask him to come up here and tell us.', "We don't know how."]);
});

test('good evidence turns the room for a moment, and none of it wins', () => {
  const { g, w } = inSession(['trey']);
  g.party.board.deductions.push('nobody_saw', 'wrong_walk', 'monday_salve', 'stopped_limping');
  accuse(g, w, 'trey'); say(g, 'trey', "Here's what we've got.");
  for (const c of session.nodes.floor.choices.filter((x) => x.if)) { say(g, 'trey', c.label); assert.equal(g.view('trey').talk.text, session.nodes[c.next].text); say(g, 'trey', "There's more."); }
  for (const p of session.nodes.floor.present) assert.ok(session.nodes[p.next].choices.some((c) => c.next === 'how'), p.id);
  assert.equal(g.as('trey', EV.TALK_LEAVE).ok, false, 'you do not get to walk away from it');
});

test('private notes stay private: nothing on screen hints at what a friend is holding', () => {
  const { g, w } = inSession(TOWNIE_IDS);
  const secret = { remy: 'rope_burn', trey: 'untouched_plate', delphine: 'ghost_remembers', maisie: 'riverfront_map' };
  for (const [t, id] of Object.entries(secret)) g.party.townies[t].notes.push(id);
  accuse(g, w, 'trey'); say(g, 'trey', "Here's what we've got.");
  assert.deepEqual(labels(g, 'trey'), ["He did it. That's what we've got."], 'a line only appears for what the whole party worked out');
  for (const t of TOWNIE_IDS) for (const [owner, id] of Object.entries(secret)) if (owner !== t) assert.equal(screen(g, t).includes(content.clues[id].text.slice(0, 40)), false, `${t} was sent ${id}`);
  assert.equal(g.as('maisie', EV.TALK_PRESENT, { id: 'rope_burn' }).ok, false, 'she cannot show what only Remy has');
  assert.equal(g.as('remy', EV.TALK_PRESENT, { id: 'rope_burn' }).hit, true, 'he can');
  for (const n of Object.values(session.nodes)) for (const c of n.choices) assert.ok(!JSON.stringify(c.if ?? {}).includes('"clue"'), `"${c.label}" would give a note away`);
  for (const o of Object.values(content.offers)) assert.ok(!session.nodes.floor.present.some((p) => p.id === o.clue), `${o.clue} was paid for`);
});

test('if the speaker drops out mid-sentence, a friend takes over, and an empty room can start again', () => {
  const { g, w } = inSession(['trey', 'remy']);
  accuse(g, w, 'trey');
  g.engine.disconnect(g.party, g.tokens.trey);
  lose(g, 'remy');
  g.send(g.tokens.remy, EV.SCRIPT_SKIP); // the film waits only for whoever is left
  assert.equal(flags(g).jury_lost, true);
  const b = inSession(['trey', 'remy']);
  b.w.exit('remy', 'to_plant_row');
  accuse(b.g, b.w, 'trey');
  b.g.engine.disconnect(b.g.party, b.g.tokens.trey);
  assert.deepEqual(b.g.party.talks, {});
  b.w.exit('remy', 'to_police_jury');
  accuse(b.g, b.w, 'remy'); lose(b.g, 'remy');
});

test('nobody answering the film cannot stop it, and a restored save carries on', () => {
  const { g, w } = inSession(['trey', 'remy']);
  accuse(g, w, 'trey');
  Object.assign(g.party, hydrate(content, serialize(g.party)));
  for (const t of ['trey', 'remy']) g.engine.connect(g.party, g.tokens[t]);
  accuse(g, w, 'remy'); lose(g, 'remy');
  g.advance(10 * 60000);
  assert.equal(g.party.vote?.id, 'act2_walker');
  Object.assign(g.party, hydrate(content, serialize(g.party)));
  for (const t of ['trey', 'remy']) g.engine.connect(g.party, g.tokens[t]);
  assert.equal(g.party.vote?.id, 'act2_walker');
});

test('the ballot is secret, and does not wait for someone who drops out of it', () => {
  const { g } = ballot(['trey', 'remy', 'maisie']);
  cast(g, 'trey', 'boo');
  assert.equal(g.view('remy').vote.result, null);
  assert.equal(JSON.stringify(g.view('remy').vote).includes(':"boo"}'), false);
  assert.equal(g.view('remy').vote.mine, null);
  cast(g, 'maisie', 'boo');
  g.engine.disconnect(g.party, g.tokens.remy);
  assert.equal(g.view('trey').vote.result.winner, 'boo');
  g.engine.connect(g.party, g.tokens.remy);
  assert.ok(g.send(g.tokens.remy, EV.VOTE_CLOSE).ok, 'and he can come back and see it');
});

test('Maisie breaks a tie, and a tie without her still ends', () => {
  const a = ballot(['trey', 'maisie']).g;
  cast(a, 'trey', 'wendell'); cast(a, 'maisie', 'pruitt');
  assert.deepEqual([a.party.vote.result.winner, a.party.vote.result.tie], ['pruitt', true]);
  const b = ballot(['trey', 'remy']).g;
  cast(b, 'trey', 'wendell'); cast(b, 'remy', 'boo');
  assert.equal(b.party.vote.result.tie, true);
  assert.ok(['wendell', 'boo'].includes(b.party.vote.result.winner));
});

test('each name gets its own paper, then it is Friday and the town stays open', () => {
  const seen = new Set();
  for (const { id } of content.votes.act2_walker.options) {
    const { g, w } = ballot(['trey']);
    cast(g, 'trey', id); g.as('trey', EV.VOTE_CLOSE);
    const { cmds } = g.got(g.tokens.trey, EV.BEAT).at(-1);
    assert.ok(cmds[0].text && cmds[1].text, id);
    seen.add(cmds[0].text + cmds[1].text);
    assert.equal(g.view('trey').ending, null);
    g.skipFilms();
    assert.equal(g.view('trey').ending, null);
    assert.equal(g.party.act, 3);
    w.act('trey', 'wendell', 'talk');
    assert.equal(g.view('trey').talk.text, wendell.nodes[id === 'wendell' ? 'fri_wendell' : 'friday'].text);
    say(g, 'trey', 'Tell us about Sunday again.');
  }
  assert.equal(seen.size, 4);
});

test('nobody names the walker before the ballot, or gives away Act 3', () => {
  const before = JSON.stringify([session, vote, open, wendell]);
  assert.equal(/pruitt|lyle|his man\b|driver/i.test(before), false);
  assert.equal(/taught him|roast|second cane|garnet|photograph|took a week/i.test(JSON.stringify([before, paper, content.votes.act2_walker, content.game.ending])), false);
});

test('the film cards, and the crowd, all have a painting', () => {
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  for (const s of Object.values(content.scripts)) for (const c of s.beats.flatMap((b) => b.cmds)) if (c.op === 'card') { assert.ok(CARDS[c.art], c.art); for (const t of [0, 3, 40]) CARDS[c.art](brush(ctx), t, 'A HEADLINE'); }
  assert.ok(content.locations.police_jury.props.some((p) => p.key === 'jury_session'));
  crowd(brush(ctx), true); crowd(brush(ctx), false);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to the end of Act 2, on foot, with the screen pointing the way`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct1(g);
    const w = guide(g);
    const next = (id) => { assert.equal(g.view('trey').objective.id, id); };
    next('witnesses');
    w.go('trey', 'plant_row'); w.exit('trey', 'to_police_jury');
    hearWendell(g, w, 'trey'); next('agenda');
    sign(g, w, 'trey'); g.skipFilms(); next('session');
    accuse(g, w, 'trey'); lose(g, 'trey', 'Ask him to come up here and tell us.'); g.skipFilms(); next('walker');
    for (const p of Object.values(g.party.players)) g.send(p.token, EV.VOTE_CAST, { option: 'pruitt' });
    assert.ok(g.as('trey', EV.VOTE_CLOSE).ok); g.skipFilms(); next('friday');
    assert.ok(g.party.act === 3 && flags(g).act2_walker_pruitt);
  });
}

test('somebody still on the way to the microphone does not make them lose twice', () => {
  const { g, w } = inSession(['trey', 'maisie']);
  accuse(g, w, 'trey');
  g.as('maisie', EV.MOVE_TO, { x: 80, y: 330 }); g.advance(12000);
  g.as('maisie', EV.ACT, { targetId: 'microphone', verb: 'use' }); // she sets off, and Trey finishes before she gets there
  lose(g, 'trey');
  for (let i = 0; i < 200 && g.party.cutscene; i++) g.advance(5000);
  assert.ok(flags(g).jury_lost);
  assert.equal(g.view('maisie').talk, null, 'the microphone is off');
  assert.equal(g.got(g.tokens.trey, EV.BEAT).filter((b) => b.scriptId === 'jury_vote' && b.beat === 0).length, 1);
  assert.equal(g.party.vote.id, 'act2_walker');
});
