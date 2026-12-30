// E3.11 Last Call on the Bend: getting aboard, five stretches, and the help they earned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from './helpers/local.js';
import { playAct3, trial, sail, stretchOf } from './helpers/act3.js';
import { HERE, SETS, saturday, say, labels, restart } from './helpers/trial.js';
import { localGame } from './helpers/local.js';
import { EV, ERR, LIMITS, TOWNIE_IDS } from '../shared/protocol.js';
import { passes } from '../game/effects.js';
import { wayThrough, STATION, PAINT } from '../game/river.js';
import { CARDS } from '../public/js/art/cards.js';
import { brush } from '../public/js/art/kit.js';

const { stretches } = content.river;
const NAMES = stretches.map((s) => s.id);
// What each kind of help is, how a party has it, and the words that have to be said out loud.
const HELP = {
  vermont: { give: (p) => { p.flags.percy_told = true; }, named: /Percy doesn't hesitate|told him the truth|telling a man the truth/ },
  free_hope: { give: (p) => { p.flags.cb_1033 = true; }, named: /ten-thirty-three/ },
  sheriff: { give: (p) => { p.board.pins.push({ id: 'offer_remy', by: 'remy' }); }, named: /Ma/ },
  supper: { give: (p) => { p.flags.tolliver_met = true; p.townies.maisie.notes.push('limp_tape'); }, named: /[Ww]eather/ },
};
const KINDS = Object.keys(HELP);
const bare = (g) => { delete g.party.flags.percy_told; delete g.party.flags.cb_1033; delete g.party.flags.tolliver_met; g.party.board.pins = []; };

/** On the steps, he has walked. */
function steps(who = TOWNIE_IDS, flags = {}) { const x = saturday(who, flags); x.w.act(x.t, 'microphone', 'use'); trial(x.g); return x; }
function aboard(who = TOWNIE_IDS, help = [], flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms(); bare(g);
  for (const k of help) HELP[k].give(g.party);
  g.as(who[0], EV.DEBUG_JUMP, { act: 3, flags: { saturday: true, trial_done: true, ...flags }, locationId: HERE, scriptId: 'all_aboard' }); g.skipFilms();
  assert.ok(g.party.river);
  return g;
}
const wait = (g) => g.advance(LIMITS.RIVER_DRIFT_MS + 1);
const wrong = { side: ({ side, speed }) => ({ side: side === 'port' ? 'starboard' : 'port', speed }), speed: ({ side, speed }) => ({ side, speed: speed === 'slow' ? 'full' : 'slow' }) };
const both = (w) => wrong.side(wrong.speed(w));

for (const n of [1, 2, 3, 4]) {
  const who = ['trey', 'maisie', 'remy', 'delphine'].slice(0, n);
  test(`${n} player${n > 1 ? 's' : ''}: from the steps, onto the boat, down the river, with nothing earned`, () => {
    const { g, w, t } = steps(who); bare(g);
    assert.equal(g.view(t).objective.id, 'river'); assert.match(g.view(t).objective.hint ?? content.objectives.find((o) => o.id === 'river').hint, /Captain Fontaine/);
    w.act(t, 'bo_fontaine', 'talk'); say(g, t, 'Can we borrow it?'); assert.ok(labels(g, t).includes('Give us a minute.')); say(g, t, 'Go after him.');
    assert.ok(g.party.river && g.party.flags.aboard);
    for (const id of TOWNIE_IDS) assert.equal(g.party.townies[id].locationId, 'dolores_ann', id);
    sail(g); g.skipFilms();
    assert.equal(g.party.flags.river_paint, 'clean'); assert.equal(g.view(t).objective.id, 'bar');
    const back = g.as(t, EV.TRAVEL, { locationId: HERE }); assert.equal(back.code, ERR.LOCKED); assert.match(back.message, /boat/);
    assert.equal(g.view(t).locationId, 'dolores_ann');
  });
}

test('only one place gathers at a time, and nobody needs Remy for the keys', () => {
  const { g, w } = steps(['delphine']);
  w.act('delphine', 'bo_fontaine', 'talk'); say(g, 'delphine', 'Can we borrow it?', 'Give us a minute.');
  assert.ok(!g.party.flags.aboard); assert.equal(g.view('delphine').locationId, HERE);
  w.act('delphine', 'bo_fontaine', 'talk'); say(g, 'delphine', 'Can we borrow it?', 'Go after him.');
  restart(g); assert.ok(g.party.river); assert.equal(g.party.townies.trey.locationId, 'dolores_ann');
  assert.deepEqual(Object.values(content.locations).filter((l) => l.gathers && passes(g.party, 'remy', l.gathers.if)).map((l) => l.id), ['dolores_ann']);
});

test('there is no Captain Fontaine until he has walked', () => {
  const { g } = saturday(['trey']);
  assert.ok(!g.view('trey').targets.some((x) => x.id === 'bo_fontaine'));
});

test('five stretches, and Percy is right about all of it', () => {
  assert.deepEqual(NAMES, ['vermont', 'stripes', 'free_hope', 'sheriff', 'supper']);
  // 1777 to 1791; 4 U.S.C. 1; the town and Free Hope; Josie left in 1978; nobody; and 1, an area code, seven more
  const want = { vermont: 1791 - 1777, stripes: 13, free_hope: 1867 - 1841, sheriff: 1991 - 1978, supper: 0 };
  for (const s of stretches) for (const b of [s.bow, ...(s.changes ?? []).map((c) => c.bow).filter(Boolean)]) assert.equal(b.answer, /another state/.test(b.question) ? 1 + 3 + 7 : want[s.id], b.question);
  const sides = new Set(stretches.map((s) => wayThrough(s).side)); assert.equal(sides.size, 2);
  assert.ok(new Set(stretches.map((s) => wayThrough(s).speed)).size === 2);
  const asked = stretches.filter((s) => /fun fact/i.test(JSON.stringify(s))); assert.deepEqual(asked.map((s) => s.id), ['vermont'], 'the first in days, and the only one');
});

test('he does not ask about the sheriff once she has been called', () => {
  for (const [flags, re] of [[{}, /sheriff been wrong/], [{ josie_book: true }, /sheriff been wrong/], [{ josie_called: true }, /another state/]]) {
    const g = aboard(['delphine'], [], flags); for (let i = 0; i < 3; i++) wait(g);
    assert.match(g.view('delphine').river.question, re);
  }
});

test('every mixture of help gets through clean, and through wrong, and is named out loud', () => {
  for (const set of SETS.map((s) => KINDS.filter((_, i) => s.includes(TOWNIE_IDS[i])))) {
    const good = aboard(TOWNIE_IDS, set); sail(good); assert.equal(good.party.flags.river_paint, 'clean', `${set}`);
    for (const [steer, cost] of [[wrong.side, 2], [wrong.speed, 1], [both, 3]]) {
      const g = aboard(TOWNIE_IDS, set);
      for (const id of NAMES) {
        const before = g.party.river.paint; const s = stretchOf(g); const { side, speed } = steer(wayThrough(s));
        const { log } = g.party.river;
        g.as('remy', EV.RIVER_DO, { action: speed }); g.as('remy', EV.RIVER_DO, { action: side });
        const x = log.at(-1);
        assert.equal(x.cost, Math.min(before, set.includes(id) ? 1 : cost), `${id} with ${set}`);
        if (HELP[id]) assert.equal(HELP[id].named.test(x.text), set.includes(id), x.text);
      }
      assert.equal(g.party.river, null); g.skipFilms();
    }
    const idle = aboard(['remy'], set); for (const _ of NAMES) wait(idle);
    assert.equal(idle.party.flags.river_paint, set.length === 0 ? 'bare' : 'worn');
  }
});

test('help changes the water, and not only the words', () => {
  const plain = aboard(TOWNIE_IDS); const helped = aboard(TOWNIE_IDS, KINDS); const speeds = [];
  for (const id of NAMES) {
    speeds.push([stretchOf(plain), stretchOf(helped)].map((s) => wayThrough(s).speed));
    assert.equal(stretchOf(helped).most, HELP[id] ? 1 : undefined); assert.equal(stretchOf(plain).most, undefined);
    wait(plain); if (helped.party.river) wait(helped);
  }
  assert.deepEqual(speeds[2], ['slow', 'full'], 'the barges wait'); assert.deepEqual(speeds[4], ['full', 'slow'], 'Junior eases off');
});

test('each kind of help needs the thing itself', () => {
  const at = (n, arrange) => { const g = aboard(['trey']); for (let i = 0; i < n; i++) wait(g); arrange(g.party); return stretchOf(g).most; };
  assert.equal(at(4, (p) => { p.flags.tolliver_met = true; }), undefined, 'nobody has it on tape');
  assert.equal(at(4, (p) => { p.townies.maisie.notes.push('limp_tape'); }), undefined, 'he never said it to them');
  assert.equal(at(4, (p) => { p.flags.tolliver_met = true; p.board.pins.push({ id: 'limp_tape', by: 'maisie' }); }), 1);
  assert.equal(at(2, (p) => { p.flags.cb_used = true; }), undefined);
  assert.equal(at(3, (p) => { p.offers.remy = { state: 'refused', clue: 'winch_counter' }; }), undefined, 'they have to have told each other');
  assert.equal(at(3, (p) => { p.offers.remy = { state: 'taken', clue: 'winch_counter' }; }), undefined, 'and nobody is told on');
  for (const t of TOWNIE_IDS) assert.equal(at(3, (p) => { p.board.pins.push({ id: `offer_${t}`, by: t }); }), 1, t);
});

test('with help or without, no one station can tell which way, or how fast', () => {
  const POWER = { remy: ['slow', 'full'], delphine: [], maisie: ['light_port', 'light_starboard'], trey: ['hail'] };
  const flip = (x) => { const s = structuredClone(x); s.bow.answer += 1; return s; };
  const respeed = (x) => { const s = structuredClone(x); if (s.radio.speed) s.radio.speed = s.radio.speed === 'slow' ? 'full' : 'slow'; else [s.light.port, s.light.starboard] = [s.light.starboard, s.light.port]; return s; };
  const seen = (help, flags, i, t, s) => {
    const g = aboard(TOWNIE_IDS, help, flags); for (let k = 0; k < i; k++) wait(g);
    const real = g.engine.content.river.stretches;
    g.engine.content.river.stretches = real.map((y, k) => (k === i ? s : y));
    try { const out = [g.view(t).river]; for (const action of POWER[t]) { g.as(t, EV.RIVER_DO, { action }); out.push(g.view(t).river); } return out; } finally { g.engine.content.river.stretches = real; }
  };
  for (const [help, flags] of [[[], {}], [KINDS, {}], [KINDS, { josie_called: true }], [[], { josie_called: true }]]) for (let i = 0; i < NAMES.length; i++) {
    const g = aboard(TOWNIE_IDS, help, flags); for (let k = 0; k < i; k++) wait(g);
    const { changes, ...s } = stretchOf(g);
    for (const t of TOWNIE_IDS) {
      const other = (t === 'delphine' ? respeed : flip)(s);
      assert.notDeepEqual(wayThrough(other), wayThrough(s));
      const [a, b] = [seen(help, flags, i, t, s), seen(help, flags, i, t, other)];
      assert.deepEqual(b, a, `${STATION[t]} can tell on ${NAMES[i]}, with ${help.length} kinds of help`);
      assert.doesNotMatch(JSON.stringify(a), /"most"|"changes"|"answer"|"speed"|"snag"/);
    }
    for (const x of ['port', 'starboard']) assert.equal(/sticking up/.test(s.light[x].text), Boolean(s.light[x].snag), `${NAMES[i]} ${x}: only a snag sticks up`);
    if (s.radio.speed) assert.match(s.radio.reply, s.radio.speed === 'full' ? /full ahead/ : /\bslow\b/); else assert.doesNotMatch(s.radio.reply, /slow|full/);
  }
});

test('the last stretch is read out in the film, word for word, and then the captain says his line', () => {
  const [last, , look] = content.scripts.river_end.beats; const s = stretches.at(-1);
  const options = last.cmds.find((c) => c.byFlag === 'river_last').options;
  const want = { ...s.lines, ...Object.fromEntries(Object.entries(s.changes[0].lines).map(([k, v]) => [`helped_${k}`, v])) };
  assert.deepEqual(options, want);
  for (const c of look.cmds.filter((x) => x.byFlag)) assert.deepEqual(Object.keys(c.options), content.river.grades.map((x) => x.id));
  for (const help of [[], KINDS]) for (const [why, steer] of [['clean', (w) => w], ['side', wrong.side], ['speed', wrong.speed]]) {
    const g = aboard(['remy'], help); sail(g, steer);
    assert.ok(JSON.stringify(g.got(g.tokens.remy, EV.BEAT)).includes(JSON.stringify(want[(help.length ? 'helped_' : '') + why])), why);
  }
  const g = aboard(['remy']); for (const _ of NAMES) wait(g); g.advance(10 * 60000);
  assert.match(JSON.stringify(g.got(g.tokens.remy, EV.BEAT)), /Did you get the bottom/); assert.equal(g.party.cutscene, null);
});

test('nobody at the wheel is ever shown the river', () => {
  const g = aboard(TOWNIE_IDS, KINDS);
  while (g.party.river) {
    const { log, ...now } = g.view('remy').river; const s = stretchOf(g);
    for (const text of [s.bow.text, s.bow.question, s.light.port.text, s.light.starboard.text, s.radio.call, s.radio.reply]) assert.ok(!JSON.stringify([now, log]).includes(JSON.stringify(text)));
    assert.ok(now.paint <= PAINT); wait(g);
  }
});

test('the boat and its films have paintings', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (/Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { calls += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const id of ['river_tug', 'river_fog', 'river_lady']) for (const t of [0, 1.3, 9]) { calls = 0; CARDS[id](brush(ctx), t); assert.ok(calls > 20, id); }
});

test('the whole story runs from the first night to the far end of the river', () => {
  const g = localGame(['trey', 'maisie']); playAct3(g);
  assert.ok(g.party.flags.river_run); assert.equal(g.party.flags.river_paint, 'clean');
});
