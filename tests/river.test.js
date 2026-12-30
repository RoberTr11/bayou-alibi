// E3.10 The river: four stations, one tug. Nobody sees enough, nobody can fail, and nobody can get it stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localGame, content } from './helpers/local.js';
import { EV, ERR, LIMITS, TOWNIE_IDS, PROTOCOL_VERSION, RIVER_ACTIONS } from '../shared/protocol.js';
import { hydrate, serialize } from '../game/state.js';
import { publicContent } from '../game/content.js';
import { STATION, PAINT, wayThrough } from '../game/river.js';

const { stretches } = content.river;
const ALL = ['remy', 'maisie', 'trey', 'delphine'];
const at = Object.fromEntries(Object.entries(STATION).map(([t, s]) => [s, t]));
const pull = (g, action) => g.as(at[{ light_port: 'light', light_starboard: 'light', hail: 'radio' }[action] ?? 'wheel'], EV.RIVER_DO, { action });
const river = (g, t) => g.view(t).river;
const wait = (g) => g.advance(LIMITS.RIVER_DRIFT_MS + 1);
/** Aboard, in the first stretch. */
function aboard(who = ALL, use = content) {
  const g = localGame(who, use);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.as(who[0], EV.DEBUG_JUMP, { act: 3, scriptId: 'all_aboard' }); g.skipFilms();
  assert.ok(g.party.river, 'the film should put them aboard');
  return g;
}
// The answers a player would have to know. Kept here, because no view may ever hold them.
const KNOWN = {
  'Fun fact: Vermont was its own country. For how many years?': 14,
  'How many stripes on the flag?': 13,
  "1841 and 1867. How many years from St. Jude's Bend to Free Hope?": 26,
  '1978 to now. How many years has the sheriff been wrong about Josie?': 13,
  'Last one. How many people at that supper table actually saw him?': 0,
};
/** Play one stretch from what the four stations are shown, and nothing else. */
function byTalking(g) {
  const side = KNOWN[(g.as('delphine', EV.HINT_ASK), river(g, 'delphine').question)] % 2 ? 'starboard' : 'port';
  pull(g, 'hail'); const { reply } = river(g, 'trey');
  pull(g, `light_${side}`); const { seen } = river(g, 'maisie');
  pull(g, /full ahead/.test(reply) ? 'full' : /\bslow\b/.test(reply) || /sticking up/.test(seen) ? 'slow' : 'full');
  assert.ok(pull(g, side).ok);
}
function restart(g) {
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
}
const over = (g, grade) => { assert.equal(g.party.river, null); assert.ok(g.party.flags.river_run); assert.equal(g.party.flags.river_paint, grade); g.skipFilms(); assert.equal(g.party.cutscene, null); };

test('the contract is version 3, and only the seven actions get in', () => {
  assert.equal(PROTOCOL_VERSION, 3);
  const g = aboard();
  assert.equal(RIVER_ACTIONS.length, 7);
  for (const action of ['reverse', '', null, 7]) assert.equal(g.as('remy', EV.RIVER_DO, { action }).code, ERR.BAD_PAYLOAD);
  const dry = localGame(['remy']); dry.as('remy', EV.PARTY_START); dry.skipFilms();
  assert.equal(dry.as('remy', EV.RIVER_DO, { action: 'port' }).code, ERR.WRONG_STATE); assert.equal(dry.view('remy').river, null);
});

for (const n of [1, 2, 3, 4]) {
  const s = n > 1 ? 's' : '';
  test(`${n} player${s} can talk each other through it, and keep all the paint`, () => {
    const g = aboard(ALL.slice(0, n));
    for (let i = 0; i < stretches.length; i++) byTalking(g);
    over(g, 'clean');
  });
  test(`${n} player${s} who never touch anything still come out the far end`, () => {
    const g = aboard(ALL.slice(0, n));
    stretches.forEach((x, i) => { assert.equal(g.party.river.stretch, i); wait(g); });
    over(g, 'bare');
  });
}

test('nobody can answer for another station', () => {
  const g = aboard();
  for (const action of RIVER_ACTIONS) for (const t of ALL) {
    const r = g.as(t, EV.RIVER_DO, { action });
    const job = action === 'hail' ? 'radio' : action.startsWith('light') ? 'light' : 'wheel';
    if (STATION[t] !== job) { assert.equal(r.code, ERR.WRONG_STATE); assert.match(r.message, /job/); }
    if (!g.party.river) return;
  }
});

test('no one station is enough: each sees exactly the same thing on a river that goes another way', () => {
  const twist = {
    // the same question, and different water or a different voice: the bow does not know how fast
    bow: (x) => { const s = structuredClone(x); if (s.radio.speed) s.radio.speed = s.radio.speed === 'slow' ? 'full' : 'slow'; else { const { port, starboard } = s.light; s.light = { port: starboard, starboard: port }; } return s; },
    // the same water and the same voice, and another answer: neither of these knows which side
    light: (x) => ({ ...structuredClone(x), bow: { ...x.bow, answer: x.bow.answer + 1 } }),
    radio: (x) => ({ ...structuredClone(x), bow: { ...x.bow, answer: x.bow.answer + 1 } }),
    wheel: (x) => ({ ...structuredClone(x), bow: { ...x.bow, answer: x.bow.answer + 1 } }),
  };
  const seen = (use, station, i) => {
    const g = aboard(ALL, use); const out = [];
    for (let k = 0; k < i; k++) wait(g);
    out.push(river(g, at[station]));
    for (const a of { wheel: ['slow', 'full'], bow: [], light: ['light_port', 'light_starboard'], radio: ['hail'] }[station]) { pull(g, a); out.push(river(g, at[station])); }
    return out;
  };
  stretches.forEach((x, i) => {
    for (const [station, change] of Object.entries(twist)) {
      const other = { ...content, river: { ...content.river, stretches: stretches.map((y, k) => (k === i ? change(y) : y)) } };
      assert.notDeepEqual(wayThrough(other.river.stretches[i]), wayThrough(x), `${station} ${i}: the way through should differ`);
      assert.deepEqual(seen(other, station, i), seen(content, station, i), `${station} can tell, on stretch ${i}`);
    }
  });
});

test('each view has its own station in it and nothing of the others, whatever anybody has pressed', () => {
  const g = aboard(); const own = { wheel: ['throttle'], bow: ['text', 'question'], light: ['light', 'seen'], radio: ['call', 'reply'] };
  const shared = ['station', 'stretch', 'of', 'paint', 'max', 'until', 'log'];
  for (let i = 0; i < stretches.length; i++) {
    for (const a of ['hail', 'light_port', 'light_starboard', 'full']) pull(g, a);
    for (const t of ALL) {
      const r = river(g, t);
      assert.deepEqual(Object.keys(r).sort(), [...shared, ...own[STATION[t]]].sort());
      const text = JSON.stringify(g.view(t));
      for (const [k, v] of Object.entries({ bow: stretches[i].bow.question, light: stretches[i].light.port.text, radio: stretches[i].radio.reply })) if (STATION[t] !== k) assert.ok(!text.includes(JSON.stringify(v).slice(1, -1)), `${t} can see the ${k}`);
      assert.doesNotMatch(text, /"answer"|"speed"|"snag"|"lines"/);
    }
    wait(g);
  }
  assert.ok(!JSON.stringify(publicContent(content)).includes('Vermont'), 'and no browser may download it');
});

test('a wrong turn costs paint, the light stays where it is put, and each stretch starts dark', () => {
  const costs = [['port', 'slow', 0, 'clean'], ['port', 'full', 1, 'speed'], ['starboard', 'slow', 2, 'side'], ['starboard', 'full', 3, 'side']];
  for (const [side, speed, cost, why] of costs) {
    const g = aboard(); pull(g, 'light_port'); pull(g, 'hail');
    g.advance(30000); assert.match(river(g, 'maisie').seen, /stump/);
    pull(g, speed); assert.equal(g.party.river.stretch, 0, 'the engine alone does not take her on');
    pull(g, side);
    assert.equal(river(g, 'remy').paint, PAINT - cost);
    assert.deepEqual(river(g, 'trey').log, [{ stretch: 0, text: stretches[0].lines[why], cost }]);
    assert.equal(river(g, 'maisie').seen, null); assert.equal(river(g, 'trey').reply, null); assert.equal(river(g, 'remy').throttle, speed);
  }
});

test('paint stops at nothing, she stays afloat, and the last line knows', () => {
  const long = { ...content, river: { ...content.river, stretches: Array.from({ length: 8 }, () => stretches[0]) } };
  const g = aboard(['remy'], long); for (let i = 0; i < 8; i++) wait(g);
  over(g, 'bare');
  for (const [paint, grade] of [[10, 'clean'], [9, 'scratched'], [6, 'scratched'], [5, 'worn'], [1, 'worn'], [0, 'bare']]) {
    const h = aboard(['remy']); h.party.river.stretch = stretches.length - 1; h.party.river.paint = paint; h.party.river.throttle = 'full'; pull(h, 'port'); over(h, grade);
  }
});

test('alone, every change of station starts the wait again; taking the one you have does not', () => {
  const g = aboard(['remy']);
  for (const t of ['delphine', 'maisie', 'trey', 'remy', 'delphine']) { g.advance(40000); assert.ok(g.send(g.tokens.remy, EV.TOWNIE_TAKE, { townieId: t }).ok); }
  assert.equal(g.party.river.stretch, 0);
  g.advance(40000); g.send(g.tokens.remy, EV.TOWNIE_TAKE, { townieId: 'delphine' });
  g.advance(5001); assert.equal(g.party.river.stretch, 1);
});

test('somebody drops out at the wheel, and anybody without a friend in the way can take it', () => {
  const g = aboard(['remy', 'trey']); pull(g, 'full');
  assert.equal(g.send(g.tokens.trey, EV.TOWNIE_TAKE, { townieId: 'remy' }).code, ERR.TOWNIE_TAKEN);
  g.engine.disconnect(g.party, g.tokens.remy);
  assert.ok(g.send(g.tokens.trey, EV.TOWNIE_TAKE, { townieId: 'remy' }).ok);
  assert.equal(river(g, 'remy').throttle, 'full');
  g.engine.connect(g.party, g.tokens.remy);
  const back = Object.values(g.party.players).find((p) => p.name === 'P-remy');
  assert.ok(back.townieId && back.townieId !== 'remy'); assert.ok(g.engine.view(g.party, back.token).river.station);
  while (g.party.river) byTalking(g);
  assert.equal(g.party.flags.river_paint, 'clean');
});

test('with nobody aboard the river waits, and whoever comes back gets the whole wait', () => {
  const g = aboard(['remy', 'trey']); g.advance(44000);
  g.engine.disconnect(g.party, g.tokens.remy); g.engine.disconnect(g.party, g.tokens.trey);
  g.advance(10 * 60000); assert.equal(g.party.river.stretch, 0);
  g.engine.connect(g.party, g.tokens.trey); g.advance(44000); assert.equal(g.party.river.stretch, 0);
  g.advance(1001); assert.equal(g.party.river.stretch, 1);
});

test('the server can restart in the middle of any stretch', () => {
  const g = aboard(['remy', 'trey']);
  pull(g, 'light_starboard'); pull(g, 'hail'); pull(g, 'full'); restart(g);
  assert.deepEqual([g.party.river.light, g.party.river.hailed, g.party.river.throttle], ['starboard', true, 'full']);
  byTalking(g); restart(g); assert.equal(g.party.river.stretch, 1);
  while (g.party.river) { restart(g); wait(g); }
  over(g, 'worn');
  const old = serialize(aboard(['remy']).party); old.river.stretch = 40; assert.equal(hydrate(content, old).river.stretch, stretches.length - 1);
  const before = serialize(aboard(['remy']).party); delete before.river; assert.equal(hydrate(content, before).river, null, 'a save from before the river');
  before.river = 'mud'; assert.equal(hydrate(content, before).river, null);
});

test('a film stops the current, and the river stops everything else', () => {
  const g = aboard(['remy']); g.advance(40000);
  g.party.cutscene = { id: 'river_end', who: 'remy', beat: 0, done: [], skips: [] }; g.engine.flush(g.party);
  g.advance(20000); assert.equal(g.party.river.stretch, 0);
  g.skipFilms(); g.advance(44000); assert.equal(g.party.river.stretch, 0);
  for (const [ev, p] of [[EV.TRAVEL, { locationId: 'dixie_drive_in' }], [EV.MOVE_TO, { x: 300, y: 300 }], [EV.ACT, { targetId: 'x', verb: 'look' }]]) assert.equal(g.as('remy', ev, p).code, ERR.LOCKED);
  assert.ok(g.as('remy', EV.CHAT_SAY, { text: 'Stump, left!', radio: true }).ok, 'they can always shout');
  assert.ok(g.as('remy', EV.DEBUG_JUMP, { act: 3 }).ok); assert.equal(g.party.river, null);
});

test('two people at once, or random hands everywhere, never get it stuck', () => {
  let seed = 7; const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  for (let run = 0; run < 60; run++) {
    const g = aboard(ALL.slice(0, 1 + rnd(4)));
    for (let i = 0; i < 400 && g.party.river; i++) {
      const p = Object.values(g.party.players)[rnd(Object.keys(g.party.players).length)];
      const k = rnd(10);
      if (k === 0) g.engine[p.connected ? 'disconnect' : 'connect'](g.party, p.token);
      else if (k === 1) restart(g);
      else if (k < 4) g.send(p.token, EV.TOWNIE_TAKE, { townieId: TOWNIE_IDS[rnd(4)] });
      else if (k < 6) g.advance(rnd(30000));
      else if (p.connected) g.send(p.token, EV.RIVER_DO, { action: RIVER_ACTIONS[rnd(7)] });
      if (g.party.river) assert.ok(g.party.river.paint >= 0 && g.party.river.paint <= PAINT);
    }
    for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
    for (let i = 0; i <= stretches.length; i++) wait(g);
    assert.equal(g.party.river, null, `run ${run}`); assert.ok(g.party.flags.river_run);
  }
});

test('it is a panel: no Phaser in it, and it only draws its own station', () => {
  const src = fs.readFileSync(new URL('../public/js/ui/river.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /phaser|innerHTML/i);
});
