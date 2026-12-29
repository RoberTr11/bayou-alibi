// E2.8, place 3: the botanica. Delphine wears her name, Odalie agrees with what you already know, and a shell picks one voice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { guide, playAct1 } from './helpers/act1.js';
import { EV, ERR, TOWNIE_IDS } from '../shared/protocol.js';
import * as dark from '../public/js/art/scenesDark.js';

const { botanica: front, botanica_back: back } = content.locations;
const TALKS = [content.talks.odalie, content.talks.odalie_back];
const SALE = /two tins|dollar ten|exact change|in my robe/i;
const ECHO = /nothing against you|talking to nobody|empty bunk/i;
const knows = (g, t, clue) => g.party.townies[t].notes.includes(clue);
const only = (g, clue) => TOWNIE_IDS.filter((t) => knows(g, t, clue));
const has = (g, t) => g.party.townies[t].inventory.includes('ghost_ear');
const screen = (g, t) => JSON.stringify([g.engine.view(g.party, g.tokens[t]), g.inbox[g.tokens[t]] ?? []]);
const text = (g, t) => g.view(t).talk.text;
const sees = (g, t, id) => g.view(t).targets.some((x) => x.id === id);
const offered = (g, t, label) => g.view(t).talk.choices.find((x) => x.label === label);
const say = (g, t, label) => {
  const c = offered(g, t, label);
  assert.ok(c, `${t} should be offered "${label}"`);
  assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok);
};
const show = (g, t, id) => g.as(t, EV.TALK_PRESENT, { id });
const leave = (g, t) => { g.as(t, EV.TALK_FLOOR); g.as(t, EV.TALK_LEAVE); };

function shop(who, act = 2) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = act;
  const w = guide(g);
  for (const t of who) w.go(t, act > 1 ? 'botanica' : 'town_square');
  return { g, w };
}
/** Delphine puts the apron on, and Odalie takes everybody in back. */
const openUp = (g, w) => { w.go('delphine', 'botanica'); w.act('delphine', 'shop_apron', 'use'); w.act('delphine', 'odalie', 'talk'); say(g, 'delphine', 'Wipe your feet.'); };
const behind = (who) => { const x = shop(who); openUp(x.g, x.w); for (const t of who) x.w.exit(t, 'to_botanica_back'); return x; };
const charm = (g, w) => { w.act('delphine', 'odalie', 'talk'); say(g, 'delphine', 'You wanted to see me.'); say(g, 'delphine', 'I thought I was hiding it.'); leave(g, 'delphine'); };

test('the shop is shut in Act 1, and open from Act 2, there and back', () => {
  const { g, w } = shop(['trey'], 1);
  const r = g.as('trey', EV.EXIT_USE, { exitId: 'to_botanica' });
  assert.equal(r.code, ERR.LOCKED);
  assert.match(r.message, /COME BACK WEDNESDAY/);
  g.party.act = 2;
  for (const place of ['botanica', 'town_square']) { w.exit('trey', `to_${place}`); assert.equal(g.party.townies.trey.locationId, place); }
});

test('only Delphine can open the back room, by wearing her own name', () => {
  const { g, w } = shop(TOWNIE_IDS);
  const shut = () => g.as('trey', EV.EXIT_USE, { exitId: 'to_botanica_back' });
  assert.equal(shut().code, ERR.LOCKED);
  assert.match(shut().message, /EMPLOYEES ONLY/);
  for (const t of ['remy', 'maisie', 'trey']) { w.act(t, 'shop_apron', 'use'); w.act(t, 'shop_apron', 'take'); }
  assert.ok(!g.party.flags.apron_on);
  w.act('trey', 'odalie', 'talk'); assert.match(text(g, 'trey'), /has been expecting you/); w.talkOut('trey', (x) => x.choices.length - 1);
  assert.equal(shut().code, ERR.LOCKED, 'talking does not do it');
  w.act('delphine', 'shop_apron', 'use');
  assert.ok(!sees(g, 'delphine', 'shop_apron'));
  w.act('trey', 'odalie', 'talk'); assert.match(text(g, 'trey'), /Look who works here/); // anybody can fetch her
  say(g, 'trey', 'Wipe your feet.');
  w.exit('trey', 'to_botanica_back');
  assert.equal(g.party.townies.trey.locationId, 'botanica_back');
});

test('Odalie is in one place at a time, and the box minds the shop', () => {
  const { g, w } = shop(['delphine']);
  assert.ok(sees(g, 'delphine', 'odalie') && !sees(g, 'delphine', 'honor_box'));
  w.act('delphine', 'shop_apron', 'use');
  assert.ok(sees(g, 'delphine', 'odalie'), 'the apron alone does not make her vanish');
  w.act('delphine', 'odalie', 'talk'); g.as('delphine', EV.TALK_LEAVE); // walked off before the end
  w.act('delphine', 'odalie', 'talk'); w.talkOut('delphine');
  assert.ok(!sees(g, 'delphine', 'odalie') && sees(g, 'delphine', 'honor_box'));
  w.exit('delphine', 'to_botanica_back'); assert.ok(sees(g, 'delphine', 'odalie'));
});

test('she does not tell who buys what; she agrees with what you already know, for everybody there', () => {
  const { g, w } = behind(TOWNIE_IDS);
  w.exit('delphine', 'to_botanica');
  g.party.townies.remy.notes.push('rope_burn', 'winch_counter');
  w.act('maisie', 'odalie', 'talk'); say(g, 'maisie', 'Who do you sell to?'); say(g, 'maisie', 'Did anybody come in on Monday?');
  for (const t of TOWNIE_IDS) assert.equal(SALE.test(screen(g, t)), false, t);
  assert.equal(show(g, 'maisie', 'rope_burn').ok, false, 'Maisie does not have it to show');
  for (let i = 0; i < 9; i++) assert.equal(show(g, 'remy', 'winch_counter').hit, false);
  assert.equal(show(g, 'remy', 'rope_burn').hit, true);
  assert.deepEqual(only(g, 'salve_tins').sort(), ['maisie', 'remy', 'trey']);
  assert.equal(SALE.test(screen(g, 'delphine')), false);
  leave(g, 'remy');
  w.exit('delphine', 'to_botanica_back');
  w.act('delphine', 'odalie', 'talk'); say(g, 'delphine', 'Tell the others about Monday.');
  assert.ok(knows(g, 'delphine', 'salve_tins'));
});

test('the charm is for Delphine to ask for, whoever starts the conversation, and there is one', () => {
  const { g, w } = behind(['trey', 'delphine']);
  w.act('trey', 'odalie', 'talk');
  assert.ok(!offered(g, 'trey', 'You wanted to see me.'));
  say(g, 'trey', 'Do you have anything for Delphine?'); assert.match(text(g, 'trey'), /She can ask me for it/);
  leave(g, 'trey');
  charm(g, w);
  assert.ok(has(g, 'delphine'));
  w.act('delphine', 'odalie', 'talk');
  assert.ok(!offered(g, 'delphine', 'You wanted to see me.'));
  assert.equal(Object.values(g.party.townies).flatMap((t) => t.inventory).filter((i) => i === 'ghost_ear').length, 1);
});

test('the charm lets nobody else hear anything', () => {
  const { g, w } = behind(TOWNIE_IDS);
  charm(g, w);
  for (const t of ['remy', 'maisie', 'trey']) {
    const from = TOWNIE_IDS.find((x) => has(g, x));
    w.go(t, 'botanica_back'); w.go(from, 'botanica_back');
    assert.ok(g.as(from, EV.ITEM_GIVE, { townieId: t, itemId: 'ghost_ear' }).ok);
    w.act(t, 'other_chair', 'look');
    w.go(t, 'town_square'); w.go(t, 'carnival_lot'); if (!g.party.visited.includes('carnival_back')) w.exit(t, 'to_carnival_back'); w.go(t, 'carnival_back'); w.act(t, 'wagon_step', 'look');
  }
  assert.ok(!g.party.flags.door_heard);
  assert.deepEqual(only(g, 'step_echo'), []);
  for (const t of TOWNIE_IDS) assert.equal(ECHO.test(screen(g, t)), false, t);
  // and every rule that asks for the shell asks for Delphine too
  const rules = Object.values(content.locations).flatMap((l) => [...l.hotspots, ...l.npcs]).flatMap((h) => ['look', 'use', 'take', 'talk'].flatMap((v) => h[v] ?? []));
  const uses = rules.map((r) => JSON.stringify(r.if ?? {})).filter((s) => s.includes('ghost_ear'));
  assert.equal(uses.length, 2);
  for (const s of uses) assert.match(s, /"townie":"delphine"/);
});

test('without the shell the step is a crowd; with it, one man, and only Delphine is told', () => {
  const { g, w } = behind(TOWNIE_IDS);
  for (const t of TOWNIE_IDS) { w.go(t, 'town_square'); w.go(t, 'carnival_lot'); w.exit(t, 'to_carnival_back'); }
  w.act('delphine', 'wagon_step', 'look');
  assert.deepEqual(only(g, 'step_echo'), []);
  w.go('delphine', 'botanica_back'); charm(g, w); w.go('delphine', 'carnival_back');
  assert.ok(g.view('delphine').targets.find((x) => x.id === 'wagon_step').fresh);
  w.act('delphine', 'wagon_step', 'look'); w.act('delphine', 'wagon_step', 'look'); // the second look is said out loud
  assert.deepEqual(only(g, 'step_echo'), ['delphine']);
  for (const t of TOWNIE_IDS) assert.equal(ECHO.test(screen(g, t)), t === 'delphine', t);
});

test('the man in the chair gets his message through, once', () => {
  const { g, w } = behind(['delphine']);
  w.act('delphine', 'other_chair', 'look'); assert.ok(!g.party.flags.door_heard);
  charm(g, w);
  w.act('delphine', 'other_chair', 'look'); assert.ok(g.party.flags.door_heard);
  w.act('delphine', 'odalie', 'talk'); assert.match(text(g, 'delphine'), /It does stick/); leave(g, 'delphine');
  w.act('delphine', 'odalie', 'talk'); assert.doesNotMatch(text(g, 'delphine'), /It does stick/);
});

test('if Delphine\'s player drops out, somebody else can wear the apron and ask', () => {
  const { g, w } = shop(['delphine', 'maisie']);
  g.party.players[g.tokens.delphine].connected = false;
  w.act('delphine', 'shop_apron', 'use'); // Maisie's player picks her up
  w.act('delphine', 'odalie', 'talk'); w.talkOut('delphine');
  w.exit('delphine', 'to_botanica_back'); charm(g, w);
  assert.ok(has(g, 'delphine'));
});

/** What the back room can say before Friday: no rule, choice or "!" that waits for Act 3, and no node only they lead to. */
function beforeFriday(x) {
  const late = (y) => (y?.if ?? y)?.all?.some?.((c) => c.actAtLeast >= 3);
  const cut = (y) => (Array.isArray(y) ? y.filter((z) => !late(z)).map(cut) : y && typeof y === 'object' ? Object.fromEntries(Object.entries(y).map(([k, v]) => [k, cut(v)])) : y);
  const out = cut(x);
  if (!out.nodes) return out;
  const reach = new Set();
  const walk = (id) => { if (!id || reach.has(id)) return; reach.add(id); [...out.nodes[id].choices, ...(out.nodes[id].present ?? [])].forEach((c) => walk(c.next)); };
  [out.start, ...(out.starts ?? []).map((s) => s.node)].forEach(walk);
  return { ...out, nodes: Object.fromEntries(Object.entries(out.nodes).filter(([id]) => reach.has(id))) };
}

test('nothing here before Friday belongs to Act 3, and the notes say only what was there', () => {
  const clues = ['salve_tins', 'step_echo'].map((id) => content.clues[id]);
  const cards = ['monday_salve', 'said_sorry'].map((id) => content.deductions[id]);
  assert.doesNotMatch(JSON.stringify([front, beforeFriday(back), TALKS.map(beforeFriday), clues, cards, content.items.ghost_ear]), /garnet|loupe|jewell?er|red bead|roast|taught|took a week|josie|partner/i);
  for (const c of clues) { assert.ok(!c.stub && !c.later && c.title.length < 28); assert.doesNotMatch(c.text, /tolliver|planted|wallet|guilty|because/i); }
  assert.doesNotMatch(content.clues.step_echo.text, /pruitt/i);
  for (const d of cards) assert.ok(!d.needed);
});

test('the show stops at the beads, and nobody makes fun of the small shelf', () => {
  assert.doesNotMatch(JSON.stringify([back, content.talks.odalie_back]), /skull|voodoo|witch|\bhex|\bcurse|potion|mama odalie has been/i);
  assert.doesNotMatch(JSON.stringify([front, back, TALKS]), /voodoo|\bloa\b|\blwa\b|\bgris|hoodoo|\bpray|\britual/i);
  assert.ok(front.hotspots.find((h) => h.id === 'small_shelf').take);
  for (const p of front.props) assert.equal(typeof dark[p.key], 'function', p.key);
  const src = fs.readFileSync(new URL('../public/js/art/scenesDark.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /'DELPHINE'|'D'/, 'the name on the apron is folded away');
});

for (const n of [1, 2, 3, 4]) {
  test(`${n} player${n > 1 ? 's' : ''} can go from the end of Act 1 to both of the shop's cards, on foot`, () => {
    const g = localGame(['trey', 'remy', 'delphine', 'maisie'].slice(0, n));
    const w = guide(g);
    playAct1(g);
    assert.ok(knows(g, 'remy', 'rope_burn'), 'from Tuesday\'s handshake');
    openUp(g, w);
    w.exit('delphine', 'to_botanica_back'); charm(g, w);
    w.go('remy', 'botanica_back'); w.act('remy', 'odalie', 'talk'); assert.equal(show(g, 'remy', 'rope_burn').hit, true); leave(g, 'remy');
    w.go('delphine', 'town_square'); w.go('delphine', 'carnival_lot'); w.exit('delphine', 'to_carnival_back'); w.act('delphine', 'wagon_step', 'look');
    for (const [a, b, id] of [['rope_burn', 'salve_tins', 'monday_salve'], ['dry_wallet', 'step_echo', 'said_sorry']]) {
      w.pin(a); w.pin(b); w.link(a, b);
      assert.ok(g.party.board.deductions.includes(id), id);
    }
  });
}
