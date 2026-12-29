import test from 'node:test';
import assert from 'node:assert/strict';
import { localGame, content } from './helpers/local.js';
import { guide } from './helpers/act1.js';
import { EV } from '../shared/protocol.js';
import { publicContent } from '../game/content.js';

const start = (who) => { const g = localGame(who); g.send(g.tokens[who[0]], EV.PARTY_START); g.skipFilms(); return g; };
const ALL = ['remy', 'maisie', 'trey', 'delphine'];

test('a clue stays private until it is pinned', () => {
  const g = start(ALL);
  const w = guide(g);
  w.act('delphine', 'speaker_pole', 'look');
  assert.ok(g.view('delphine').notes.some((n) => n.id === 'josie_echo'));
  assert.equal(JSON.stringify(g.view('remy')).includes('furniture'), false, 'Remy must not receive the text');
  assert.equal(JSON.stringify(g.got(g.tokens.remy, EV.SAY)).includes('somebody here'), false, 'finding a clue is whispered');
  assert.ok(g.as('delphine', EV.CLUE_PIN, { clueId: 'josie_echo', via: 'hand' }).ok);
  assert.ok(g.view('remy').board.pins.some((p) => p.id === 'josie_echo'));
});

test('a hold lasts only while that townie stands still', () => {
  const g = start(['trey', 'remy']);
  const w = guide(g);
  g.party.flags.hired = true;
  w.go('trey', 'parish_jail'); w.go('remy', 'parish_jail');
  w.act('remy', 'evidence_tray', 'use');
  assert.ok(!g.party.flags.tray_seen, 'the sheriff is watching');
  w.act('trey', 'payphone', 'use');
  g.as('trey', EV.MOVE_TO, { x: 200, y: 320 }); g.advance(5000);
  w.act('remy', 'evidence_tray', 'use');
  assert.ok(!g.party.flags.tray_seen, 'Trey hung up when he walked away');
  w.act('trey', 'payphone', 'use');
  w.act('remy', 'evidence_tray', 'use');
  assert.ok(g.party.flags.tray_seen);
  assert.ok(g.party.townies.remy.notes.includes('dry_wallet') && !g.party.townies.trey.notes.includes('dry_wallet'));
});

test('one townie cannot be their own distraction', () => {
  const g = start(['trey']);
  const w = guide(g);
  g.party.flags.hired = true;
  w.go('trey', 'parish_jail');
  w.act('trey', 'payphone', 'use');
  w.act('trey', 'evidence_tray', 'use');
  assert.ok(!g.party.flags.tray_seen);
});

test('two people have to agree on a link, and a wrong one passes the string on', () => {
  const g = start(['remy', 'maisie']);
  g.party.board.pins.push({ id: 'dry_wallet', by: 'remy' }, { id: 'open_wagon', by: 'remy' }, { id: 'tad_stick', by: 'remy' });
  assert.ok(g.as('remy', EV.BOARD_LINK, { a: 'dry_wallet', b: 'tad_stick' }).ok);
  assert.equal(g.as('remy', EV.BOARD_SECOND).ok, false, 'you cannot second yourself');
  assert.equal(g.as('maisie', EV.BOARD_SECOND).hit, false);
  assert.equal(g.as('remy', EV.BOARD_LINK, { a: 'dry_wallet', b: 'open_wagon' }).ok, false, 'the string moved on');
  assert.ok(g.as('maisie', EV.BOARD_LINK, { a: 'open_wagon', b: 'dry_wallet' }).ok);
  assert.equal(g.as('remy', EV.BOARD_SECOND).hit, true);
});

test('testimony: anyone may press or present, each sees only their own read, patience runs out', () => {
  const g = start(['maisie', 'remy', 'trey']);
  const w = guide(g);
  g.party.flags.hired = true;
  for (const t of ['maisie', 'remy', 'trey']) w.go(t, 'parish_jail');
  w.act('maisie', 'sheriff_mouton', 'talk');
  assert.ok(g.as('maisie', EV.TALK_PAGE, { dir: 1 }).ok);
  assert.match(g.view('remy').talk.reads[0].text, /ducks/);
  assert.equal(g.view('maisie').talk.reads.some((r) => r.townieId === 'maisie'), false, 'Maisie noticed nothing on this line');
  assert.deepEqual(g.view('maisie').talk.others, ['remy'], 'but she can see that Remy did');
  assert.equal(g.as('remy', EV.TALK_PAGE, { dir: 1 }).ok, false, 'only the floor turns the page');
  assert.ok(g.as('remy', EV.TALK_PRESS).ok);
  g.party.board.pins.push({ id: 'tad_stick', by: 'remy' });
  for (let i = 0; i < 4; i++) g.as('trey', EV.TALK_PRESENT, { id: 'tad_stick' });
  assert.match(g.view('trey').talk.text, /Out/);
});

test('only Delphine hears the ghost; the others see her talking to nobody', () => {
  const g = start(['delphine', 'trey']);
  const w = guide(g);
  w.go('delphine', 'cemetery'); w.go('trey', 'cemetery');
  assert.ok(!g.view('trey').targets.some((t) => t.id === 'green_ghost'));
  assert.ok(g.view('trey').targets.some((t) => t.id === 'cold_spot'));
  w.act('delphine', 'green_ghost', 'talk');
  assert.match(g.view('delphine').talk.text, /Fun fact/);
  assert.equal(/Fun fact/.test(JSON.stringify(g.view('trey').talk)), false);
});

test('an absent friend never holds up the game: films, votes, pockets', () => {
  const g = localGame(['remy', 'maisie']);
  g.send(g.tokens.remy, EV.PARTY_START);
  g.party.townies.maisie.inventory.push('rusty_key');
  g.engine.disconnect(g.party, g.tokens.maisie);
  for (let i = 0; i < 5; i++) g.send(g.tokens.remy, EV.SCRIPT_DONE, { scriptId: g.party.cutscene?.id ?? 'x', beat: g.party.cutscene?.beat ?? 0 });
  assert.equal(g.party.cutscene, null);
  assert.ok(g.send(g.tokens.remy, EV.TOWNIE_TAKE, { townieId: 'maisie' }).ok, 'borrow the townie of someone away');
  assert.ok(g.view('maisie').pockets.items.includes('rusty_key'));
  g.engine.connect(g.party, g.tokens.maisie);
  assert.ok(Object.values(g.party.players).every((p) => p.townieId), 'the returning player gets a townie');
});

test('a beat nobody answers times out', () => {
  const g = localGame(['remy']);
  g.send(g.tokens.remy, EV.PARTY_START);
  g.advance(10 * 60000);
  assert.equal(g.party.cutscene, null);
});

test('ballots are secret until everyone has voted, and Maisie breaks a tie', () => {
  const g = start(['remy', 'maisie']);
  g.engine.content.votes.act1_cane && (g.party.vote = { id: 'act1_cane', cast: {}, result: null });
  g.as('remy', EV.VOTE_CAST, { option: 'tad' });
  assert.equal(JSON.stringify(g.view('maisie').vote).includes('"tad":'), false);
  assert.equal(g.view('maisie').vote.result, null);
  g.as('maisie', EV.VOTE_CAST, { option: 'tolliver' });
  assert.equal(g.view('remy').vote.result.winner, 'tolliver');
  assert.equal(g.view('remy').vote.result.tie, true);
});

test('envelopes at the end are private', () => {
  const g = start(ALL);
  g.party.cutscene = { id: 'headline', who: 'remy', beat: 1, done: [], skips: [] };
  for (const t of ALL) g.engine.connect(g.party, g.tokens[t]);
  const letters = ALL.map((t) => g.got(g.tokens[t], EV.BEAT).flatMap((b) => b.cmds).find((c) => c.op === 'letter')?.text);
  assert.equal(new Set(letters).size, 4);
  assert.ok(letters.every((l) => typeof l === 'string'));
});

test('radio pins are overheard', () => {
  const g = start(ALL);
  const w = guide(g);
  w.act('delphine', 'speaker_pole', 'look');
  w.go('delphine', 'cemetery');
  assert.equal(g.as('delphine', EV.CLUE_PIN, { clueId: 'josie_echo', via: 'hand' }).ok, false);
  assert.ok(g.as('delphine', EV.CLUE_PIN, { clueId: 'josie_echo', via: 'cb' }).ok);
  assert.equal(g.party.flags.cb_used, true);
});

test('browsers never receive tokens or the solution', () => {
  const g = start(ALL);
  const text = JSON.stringify(g.view('remy'));
  for (const t of ALL) assert.equal(text.includes(g.tokens[t]), false, 'a token in a view would let players hijack each other');
  const pub = JSON.stringify(publicContent(content));
  for (const secret of ['dry_wallet', 'wallet_planted', 'over our heads', 'Fun fact', 'rope burn']) assert.equal(pub.includes(secret), false, secret);
});

test('the back room scene can be interrupted or not, and Gideon lines depend on it', () => {
  const g = start(['trey', 'remy']);
  const w = guide(g);
  g.party.act = 2;
  w.go('trey', 'parish_jail');
  w.act('trey', 'back_room_door', 'use');
  assert.equal(g.party.flags.back_room_done, true);
  assert.equal(g.party.flags.back_room_interrupted, undefined);
  g.party.flags.back_room_done = false;
  g.party.cutscene = null;
  g.party.flags.cb_1033 = true;
  g.party.flags.breaker_tripped = true;
  w.act('trey', 'back_room_door', 'use');
  assert.equal(g.party.flags.back_room_done, true);
  assert.equal(g.party.flags.back_room_interrupted, true);
});
