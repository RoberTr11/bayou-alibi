// E2.8, place 2: the carnival lot. Remy reads the step, Zelda says what she heard, and one thing stays unsaid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { beforeFriday } from './helpers/friday.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';
import * as dark from '../public/js/art/scenesDark.js';

const { carnival_lot: front, carnival_back: back, dixie_drive_in: dixie } = content.locations;
const zelda = content.talks.zelda_lot;
const PRINT = /pale gray|like plaster|seventeens|stone grit/i;
const BOOTS = /by my clock|by her clock|boots on the gravel/i;
const QUIET = /cup's full|already full|pouring anyway/i;
const SECRET = /josie|mouton|niece|hargrove|tulsa|oklahoma|jo hayes|route book|ledger|ticket seller|seventy-eight|1978|thirteen|promise|phone/i;
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const only = (g, clue) => TOWNIE_IDS.filter((t) => knows(g, t, clue));
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const text = (g, t) => g.view(t).talk.text;
const sees = (g, t, id) => g.view(t).targets.some((x) => x.id === id);
const say = (g, t, label) => {
  const c = g.view(t).talk.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};
const show = (g, t, id) => g.as(t, EV.TALK_PRESENT, { id });

function lot(who, act = 2) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, act > 1 ? 'carnival_lot' : 'town_square');
  return { g, w };
}
const behind = (who) => { const x = lot(who); for (const t of who) x.w.exit(t, 'to_carnival_back'); return x; };

test('the lane is blocked in Act 1, and open from Act 2, there and back', () => {
  const { g, w } = lot(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_carnival_lot' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /sawhorse/);
  g.party.act = 2;
  for (const place of ['carnival_lot', 'carnival_back', 'carnival_lot', 'town_square']) {
    w.exit('trey', `to_${place}`);
    assert.equal(g.party.townies.trey.locationId, place);
  }
});

test('Zelda is in one place at a time, and the truck says where', () => {
  for (const act of [1, 2, 3]) {
    const { g, w } = lot(['maisie'], act);
    w.go('maisie', 'dixie_drive_in');
    assert.equal(sees(g, 'maisie', 'zelda'), act === 1, `act ${act}, Drive-In`);
    assert.equal(sees(g, 'maisie', 'truck_card'), act > 1, `act ${act}, card`);
    if (act === 1) continue;
    w.go('maisie', 'carnival_lot');
    assert.equal(sees(g, 'maisie', 'zelda'), false, 'nobody is working out front');
    w.exit('maisie', 'to_carnival_back');
    assert.ok(sees(g, 'maisie', 'zelda'));
  }
});

test('the word comes off with one on the ladder and one on the ground, and she notices once', () => {
  const { g, w } = lot(['remy', 'trey']);
  w.act('remy', 'banner_paint', 'use');
  assert.ok(!g.party.flags.banner_clean, 'nobody can do it alone');
  w.act('trey', 'ladder', 'use'); w.act('trey', 'ticket_booth', 'use'); // walks off
  w.act('remy', 'banner_paint', 'use');
  assert.ok(!g.party.flags.banner_clean, 'the ladder has to be held');
  w.act('trey', 'ladder', 'use'); w.act('remy', 'banner_paint', 'use');
  assert.ok(g.party.flags.banner_clean);
  assert.ok(!sees(g, 'remy', 'banner_paint') && sees(g, 'remy', 'gideon_banner'));
  w.exit('remy', 'to_carnival_back');
  w.act('remy', 'zelda', 'talk'); assert.match(text(g, 'remy'), /off my banner/); g.as('remy', EV.TALK_LEAVE);
  w.act('remy', 'zelda', 'talk'); assert.doesNotMatch(text(g, 'remy'), /off my banner/);
});

test('one player can hold the ladder and climb it, by swapping', () => {
  const { g, w } = lot(['remy']);
  w.go('trey', 'carnival_lot');
  w.act('trey', 'ladder', 'use'); w.act('remy', 'banner_paint', 'use');
  assert.ok(g.party.flags.banner_clean);
});

test('only Remy reads the step, and nobody else is sent a word of it', () => {
  const { g, w } = behind(TOWNIE_IDS);
  for (const t of TOWNIE_IDS) if (t !== 'remy') { w.act(t, 'wagon_step', 'look'); w.act(t, 'gideon_wagon', 'look'); }
  assert.deepEqual(only(g, 'wagon_step'), []);
  w.act('remy', 'wagon_step', 'look'); w.act('remy', 'wagon_step', 'look'); // the second look is said out loud
  assert.deepEqual(only(g, 'wagon_step'), ['remy']);
  for (const t of TOWNIE_IDS) assert.equal(PRINT.test(screen(g, t)), t === 'remy', t);
});

test('asking gets nothing about the boots; the print gets all of it, for everybody there', () => {
  const { g, w } = behind(TOWNIE_IDS);
  w.exit('delphine', 'to_carnival_lot');
  w.act('maisie', 'zelda', 'talk');
  say(g, 'maisie', 'Tell us about Monday morning.'); say(g, 'maisie', 'Was anybody at the wagon before that?');
  for (const t of TOWNIE_IDS) assert.equal(BOOTS.test(screen(g, t)), false, t);
  assert.equal(show(g, 'maisie', 'wagon_step').ok, false, 'Maisie does not have it to show');
  w.act('remy', 'wagon_step', 'look');
  assert.equal(show(g, 'remy', 'wagon_step').hit, true);
  assert.deepEqual(only(g, 'zelda_boots').sort(), ['maisie', 'remy', 'trey']);
  assert.equal(BOOTS.test(screen(g, 'delphine')), false);
  g.as('remy', EV.TALK_FLOOR); g.as('remy', EV.TALK_LEAVE);
  w.exit('delphine', 'to_carnival_back');
  w.act('delphine', 'zelda', 'talk'); say(g, 'delphine', 'Tell the others about the boots.');
  assert.ok(knows(g, 'delphine', 'zelda_boots'));
});

test('a wrong note costs nothing, a pinned one works for anybody, and the print works from the first word', () => {
  const { g, w } = behind(['trey']);
  g.party.townies.trey.notes.push('gideon_quiet');
  g.party.board.pins.push({ id: 'wagon_step', by: 'remy', cb: false });
  w.act('trey', 'zelda', 'talk');
  for (let i = 0; i < 9; i++) assert.equal(show(g, 'trey', 'gideon_quiet').hit, false);
  assert.equal(show(g, 'trey', 'wagon_step').hit, true);
  assert.ok(knows(g, 'trey', 'zelda_boots'));
});

test('if the one she was talking to drops out, somebody else can finish', () => {
  const { g, w } = behind(['remy', 'maisie']);
  w.act('remy', 'wagon_step', 'look'); w.act('remy', 'zelda', 'talk');
  g.party.players[g.tokens.remy].connected = false;
  g.as('maisie', EV.TALK_FLOOR); g.as('maisie', EV.TALK_LEAVE);
  w.act('remy', 'zelda', 'talk'); // Maisie's player picks Remy up
  assert.equal(show(g, 'remy', 'wagon_step').hit, true);
});

test('only Delphine sees that Zelda is keeping something, whoever asks', () => {
  const { g, w } = behind(TOWNIE_IDS);
  w.act('trey', 'zelda', 'talk'); say(g, 'trey', "You've played this town before.");
  assert.deepEqual(only(g, 'zelda_quiet'), ['delphine']);
  for (const t of TOWNIE_IDS) assert.equal(QUIET.test(screen(g, t)), t === 'delphine', t);
  say(g, 'trey', 'What year was that?');
  assert.doesNotMatch(text(g, 'trey'), /\d/);
});

test('nothing here says what she is keeping, until Friday', () => {
  const clues = ['wagon_step', 'zelda_boots', 'zelda_quiet'].map((id) => content.clues[id]);
  const cards = ['same_dust', 'not_gideon'].map((id) => content.deductions[id]);
  const card = dixie.hotspots.find((h) => h.id === 'truck_card');
  assert.doesNotMatch(JSON.stringify([front, beforeFriday(back), beforeFriday(zelda), clues, cards, card]), SECRET);
  assert.ok(!Object.values(content.deductions).some((d) => (d.links ?? d.linksAny).includes('zelda_quiet')), 'the board does not work it out for them either');
});

test('the notes say what was there, and the props have a painting', () => {
  for (const id of ['wagon_step', 'zelda_boots', 'zelda_quiet']) {
    const c = content.clues[id];
    assert.ok(!c.stub && !c.later && c.title.length < 28, id);
    assert.doesNotMatch(c.text, /pruitt|tolliver|planted|monument|chisel|secret|because/i, id);
  }
  for (const p of [...front.props, ...dixie.props]) assert.equal(typeof dark[p.key], 'function', p.key);
  const src = fs.readFileSync(new URL('../public/js/art/scenesDark.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /eleven|seventeen/i);
});

test('the show stops at the tent', () => {
  const people = JSON.stringify([back, zelda]);
  assert.doesNotMatch(people, /freak|gypsy|gypsies|crystal ball|aligator|volcano|colossus|\bmidget|\bcarny|sees all/i);
  assert.doesNotMatch(JSON.stringify([front, back, zelda]), /freak|gypsy|gypsies/i);
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to the boots on the gravel, on foot`, () => {
    const g = localGame(['trey', 'remy', 'delphine', 'maisie'].slice(0, n));
    const w = guide(g);
    playAct1(g, { until: 'gideon_met' });
    w.go('trey', 'old_landing'); w.act('trey', 'sarge', 'talk'); w.talkOut('trey'); // he only tells it in Act 1
    playAct1(g);
    w.go('trey', 'carnival_lot'); w.go('remy', 'carnival_lot');
    w.act('trey', 'ladder', 'use'); w.act('remy', 'banner_paint', 'use');
    assert.ok(g.party.flags.banner_clean);
    w.exit('remy', 'to_carnival_back'); w.act('remy', 'wagon_step', 'look');
    w.act('remy', 'zelda', 'talk'); assert.equal(show(g, 'remy', 'wagon_step').hit, true); g.as('remy', EV.TALK_LEAVE);
    w.go('delphine', 'carnival_back'); w.act('delphine', 'zelda', 'talk'); say(g, 'delphine', "You've played this town before.");
    assert.ok(knows(g, 'delphine', 'zelda_quiet')); g.as('delphine', EV.TALK_LEAVE);
    for (const [a, b, id] of [['chisel_man', 'wagon_step', 'same_dust'], ['zelda_boots', 'wagon_step', 'not_gideon']]) {
      w.pin(a); w.pin(b); w.link(a, b);
      assert.ok(g.party.board.deductions.includes(id), id);
    }
  });
}

test('a party that never sat down with Sarge still clears Gideon of the boots', () => {
  const g = localGame(['remy']);
  playAct1(g);
  assert.deepEqual(only(g, 'chisel_man'), []);
  const w = guide(g);
  w.go('remy', 'carnival_lot'); w.exit('remy', 'to_carnival_back'); w.act('remy', 'wagon_step', 'look');
  w.act('remy', 'zelda', 'talk'); assert.equal(show(g, 'remy', 'wagon_step').hit, true); g.as('remy', EV.TALK_LEAVE);
  w.pin('wagon_step'); w.pin('zelda_boots'); w.link('zelda_boots', 'wagon_step');
  assert.ok(g.party.board.deductions.includes('not_gideon'));
});
