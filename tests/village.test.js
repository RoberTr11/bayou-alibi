// E2.8, place 1: the Indian Village. Celestine Fabre watches what you do. Nothing you say gets you Gideon's alibi.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';
import * as boat from '../public/js/art/scenesBoat.js';

const { indian_village: front, village_porch: porch } = content.locations;
const TALKS = ['celestine', 'celestine_porch', 'dale'].map((id) => content.talks[id]);
const EARN = ['village_paid', 'village_ice', 'village_ate', 'village_washed'];
const ALIBI = /all I could see|held them up|antenna|old gumbo|bad card|terrible card|score pad/i;
const LETTER = /postmark|1984|April/i;
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const say = (g, t, label) => {
  const c = g.view(t).talk.choices.find((x) => x.label === label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};
const text = (g, t) => g.view(t).talk.text;

function village(who, act = 2) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, act > 1 ? 'indian_village' : 'town_square');
  return { g, w };
}
/** talk to somebody, hear the first line, and leave */
const hello = (g, w, t, who = 'celestine') => { w.act(t, who, 'talk'); const line = text(g, t); g.as(t, EV.TALK_LEAVE); return line; };
const invite = (g, w, t) => { w.act(t, 'coffee_can', 'use'); w.act(t, 'ice', 'use'); hello(g, w, t); };
const supper = (g, w, t) => { hello(g, w, t); w.act(t, 'plates', 'use'); w.act(t, 'dishpan', 'use'); };
const hearIt = (g, w, t) => { w.act(t, 'celestine', 'talk'); say(g, t, 'Where was he at nine o\'clock?'); };
const inside = (who) => { const x = village(who); invite(x.g, x.w, who[0]); for (const t of who) x.w.exit(t, 'to_village_porch'); return x; };

test('the road is chained in Act 1, and open from Act 2, there and back', () => {
  const { g, w } = village(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_indian_village' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /GONE FISHING/);
  g.party.act = 2;
  w.exit('trey', 'to_indian_village');
  assert.equal(g.party.townies.trey.locationId, 'indian_village');
  w.exit('trey', 'to_town_square');
  assert.equal(g.party.townies.trey.locationId, 'town_square');
});

test('no choice in any conversation here does anything: only deeds count', () => {
  for (const talk of TALKS) for (const [id, node] of Object.entries(talk.nodes)) {
    for (const c of node.choices) assert.ok(!c.effects, `${talk.id}.${id}: "${c.label}" must not earn anything`);
    for (const fx of node.onEnter ?? []) assert.ok(!EARN.includes(fx.flag), `${talk.id}.${id} must not hand out ${fx.flag}`);
  }
  const deeds = [...front.hotspots, ...porch.hotspots].flatMap((h) => ['use', 'take'].flatMap((v) => h[v] ?? [])).flatMap((r) => r.effects ?? []).map((e) => e.flag);
  for (const f of EARN) assert.ok(deeds.includes(f), f);
});

test('talking alone gets nobody past the curtain, however long they keep at it', () => {
  const { g, w } = village(['maisie']);
  g.party.townies.maisie.notes.push('gideon_quiet');
  for (let i = 0; i < 12; i++) { w.act('maisie', 'celestine', 'talk'); w.talkOut('maisie', (t) => (g.party.talks.indian_village.node === 'hello' ? i % t.choices.length : t.choices.length - 1)); }
  assert.equal(g.as('maisie', EV.EXIT_USE, { exitId: 'to_village_porch' }).code, ERR.LOCKED);
  assert.equal(ALIBI.test(screen(g, 'maisie')), false);
});

test('a dollar or the ice alone is only half of it, whichever comes first', () => {
  for (const [a, b] of [['coffee_can', 'ice'], ['ice', 'coffee_can']]) {
    const { g, w } = village(['trey']);
    w.act('trey', a, 'use');
    assert.match(hello(g, w, 'trey'), /one thing left/);
    assert.equal(g.as('trey', EV.EXIT_USE, { exitId: 'to_village_porch' }).code, ERR.LOCKED);
    w.act('trey', b, 'use');
    assert.match(hello(g, w, 'trey'), /It's a curtain/);
    w.exit('trey', 'to_village_porch');
    assert.equal(g.party.townies.trey.locationId, 'village_porch');
  }
});

test('on the porch the alibi waits for supper and for the dishes', () => {
  const { g, w } = inside(['trey']);
  const nothing = (when) => { assert.equal(knows(g, 'trey', 'fabre_supper'), false, when); assert.equal(ALIBI.test(screen(g, 'trey')), false, when); };
  w.act('trey', 'dishpan', 'use'); nothing('washing an empty pan');
  w.act('trey', 'celestine', 'talk'); say(g, 'trey', 'We came about Gideon Pomeroy.'); g.as('trey', EV.TALK_LEAVE); nothing('asking');
  w.act('trey', 'dishpan', 'use'); hello(g, w, 'trey'); nothing('washing before eating');
  w.act('trey', 'plates', 'use'); hello(g, w, 'trey'); nothing('eating');
  w.act('trey', 'plates', 'take'); hello(g, w, 'trey'); nothing('stacking');
  w.act('trey', 'porch_tv', 'look'); w.act('trey', 'dale', 'talk'); say(g, 'trey', 'You fish the old pier?'); say(g, 'trey', 'You were in the Gulf.'); g.as('trey', EV.TALK_LEAVE); nothing('Dale');
  w.act('trey', 'dishpan', 'use');
  hearIt(g, w, 'trey');
  assert.ok(knows(g, 'trey', 'fabre_supper'));
  assert.match(text(g, 'trey'), /all I could see/);
});

test('a rude party out front is shut out, and can sweep its way back', () => {
  const { g, w } = village(['remy']);
  w.act('remy', 'photo_board', 'use');
  w.act('remy', 'coffee_can', 'use'); w.act('remy', 'ice', 'take');
  assert.match(hello(g, w, 'remy'), /got your picture/);
  assert.equal(g.as('remy', EV.EXIT_USE, { exitId: 'to_village_porch' }).code, ERR.LOCKED);
  w.act('remy', 'broom', 'use');
  assert.match(hello(g, w, 'remy'), /It's a curtain/);
  w.act('remy', 'photo_board', 'use');
  assert.ok(!g.party.flags.village_rude, 'nobody does it twice');
  w.exit('remy', 'to_village_porch'); supper(g, w, 'remy'); hearIt(g, w, 'remy');
  assert.ok(knows(g, 'remy', 'fabre_supper'));
});

test('rude at the last minute, front and back, still is not a dead end', () => {
  const { g, w } = inside(['trey', 'maisie']);
  supper(g, w, 'trey');
  w.act('trey', 'empty_chair', 'use');
  w.exit('maisie', 'to_indian_village'); w.act('maisie', 'photo_board', 'use');
  assert.match(hello(g, w, 'trey'), /photo board/);
  w.act('maisie', 'broom', 'use');
  assert.match(hello(g, w, 'trey'), /straw hat, on the floor/);
  assert.equal(knows(g, 'trey', 'fabre_supper'), false);
  w.act('trey', 'empty_chair', 'use'); w.act('trey', 'empty_chair', 'use');
  assert.ok(!g.party.flags.chair_sat, 'the hat stays where it was put');
  hearIt(g, w, 'trey');
  assert.ok(knows(g, 'trey', 'fabre_supper'));
});

test('everybody on the porch hears it, the lot does not, and she will tell it again', () => {
  const { g, w } = inside(TOWNIE_IDS);
  w.exit('delphine', 'to_indian_village');
  supper(g, w, 'remy'); hearIt(g, w, 'trey');
  for (const t of ['remy', 'maisie', 'trey']) assert.ok(knows(g, t, 'fabre_supper'), t);
  assert.equal(knows(g, 'delphine', 'fabre_supper'), false);
  assert.equal(/all I could see/i.test(screen(g, 'delphine')), false);
  g.as('trey', EV.TALK_LEAVE);
  w.exit('delphine', 'to_village_porch');
  w.act('delphine', 'celestine', 'talk'); say(g, 'delphine', 'Tell it once more, for the others.');
  assert.ok(knows(g, 'delphine', 'fabre_supper'));
});

test('if the one she was talking to drops out, somebody else can finish', () => {
  const { g, w } = inside(['trey', 'maisie']);
  supper(g, w, 'trey');
  w.act('trey', 'celestine', 'talk');
  g.party.players[g.tokens.trey].connected = false;
  g.as('maisie', EV.TALK_FLOOR);
  say(g, 'maisie', "Where was he at nine o'clock?");
  assert.ok(knows(g, 'maisie', 'fabre_supper'));
});

test('only Maisie reads the letter by the door, and nobody else is sent a word of it', () => {
  const { g, w } = inside(TOWNIE_IDS);
  for (const t of TOWNIE_IDS) if (t !== 'maisie') for (const v of ['look', 'take']) w.act(t, 'door_letter', v);
  w.act('maisie', 'door_letter', 'look'); w.act('maisie', 'door_letter', 'look');
  for (const t of TOWNIE_IDS) {
    assert.equal(knows(g, t, 'pipeline_paper'), t === 'maisie', t);
    if (t !== 'maisie') assert.equal(LETTER.test(screen(g, t)), false, `${t} must be told about the letter`);
  }
});

test('she is in one place at a time', () => {
  const { g } = inside(['trey', 'maisie']);
  assert.ok(g.view('trey').targets.some((t) => t.id === 'celestine'));
  assert.ok(g.party.flags.celestine_in);
  guide(g).exit('maisie', 'to_indian_village');
  assert.ok(!g.view('maisie').targets.some((t) => t.id === 'celestine'));
});

test('the notes say what was there, and both props have a painting', () => {
  for (const id of ['fabre_supper', 'pipeline_paper']) {
    const c = content.clues[id];
    assert.ok(!c.stub && !c.later && c.title.length < 28, id);
    assert.equal(/alibi|innocent|because|lied|tolliver/i.test(c.text), false, id);
  }
  for (const p of [...front.props, ...porch.props]) {
    assert.equal(typeof boat[p.key], 'function', p.key);
    assert.ok([...front.hotspots, ...porch.hotspots].some((h) => h.id === p.openWhen), p.openWhen);
  }
  const src = fs.readFileSync(new URL('../public/js/art/scenesBoat.js', import.meta.url), 'utf8');
  assert.equal(/1984|no objections/i.test(src), false);
});

test('the shop\'s idea of Indians stops at the curtain', () => {
  const back = JSON.stringify([porch, content.talks.celestine_porch, content.talks.dale]);
  assert.equal(/feather|teepee|tomahawk|headdress|squaw|warrior|ancient|spirit|sacred|ceremon|chant/i.test(back), false);
  assert.equal(/chitimacha|coushatta|choctaw|tunica|biloxi|houma/i.test(back + JSON.stringify([front, content.talks.celestine])), false, 'no real nation is named');
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to Gideon's alibi, on foot`, () => {
    const g = localGame(['trey', 'maisie', 'remy', 'delphine'].slice(0, n));
    playAct1(g);
    const w = guide(g);
    w.go('trey', 'indian_village'); w.act('trey', 'coffee_can', 'use');
    w.go('remy', 'indian_village'); w.act('remy', 'ice', 'use');
    hello(g, w, 'trey');
    w.exit('trey', 'to_village_porch'); supper(g, w, 'trey'); hearIt(g, w, 'trey'); g.as('trey', EV.TALK_LEAVE);
    w.go('maisie', 'village_porch'); w.act('maisie', 'door_letter', 'look');
    w.go('maisie', 'dixie_drive_in');
    w.pin('fabre_supper'); w.pin('gideon_quiet'); w.link('gideon_quiet', 'fabre_supper');
    assert.ok(g.party.board.deductions.includes('somebody_saw'));
    w.go('maisie', 'plant_row'); w.exit('maisie', 'to_police_jury'); w.act('maisie', 'renewal_map', 'look');
    w.pin('riverfront_map'); w.pin('pipeline_paper'); w.link('pipeline_paper', 'riverfront_map');
    assert.ok(g.party.board.deductions.includes('yes_first'));
  });
}
