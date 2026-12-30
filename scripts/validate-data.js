// scripts/validate-data.js: cross-reference check for data/. Part of `npm run check`.
// It answers one question: does every id, node, exit and point in the data actually exist?
import path from 'node:path';
import { EFFECT_OPS, VERBS, CMD_OPS, TOWNIE_IDS } from '../shared/protocol.js';
import { CONDITION_KEYS } from '../shared/conditions.js';
import { isWalkable, findPath } from '../shared/pathfinding.js';
import { loadContent } from '../server/loader.js';
import fs from 'node:fs';

const DIR = path.resolve(process.env.DATA_DIR ?? 'data');
const errors = [];
const err = (where, msg) => errors.push(`[DATA] ${where}: ${msg}`);
let c;
try { c = loadContent(DIR); } catch (e) { console.error(`[DATA] ${e.message}`); process.exit(1); }

const learned = new Set();
const flagsSet = new Set(Object.values(c.votes).flatMap((v) => [`${v.id}_done`, ...v.options.map((o) => `${v.id}_${o.id}`)]).concat('cb_used', 'never', 'episode_over', 'river_paint', 'river_last', TOWNIE_IDS.flatMap((t) => [`offer_${t}_taken`, `offer_${t}_refused`])));
const flagsRead = new Map();
const holdsMade = new Set();
const holdsRead = new Map();

const REF = { clue: 'clues', pinned: 'clues', deduced: 'deductions', hasItem: 'items', partyHasItem: 'items', townie: 'townies', here: 'townies' };
function cond(where, x) {
  if (x === undefined) return;
  if (Array.isArray(x)) { x.forEach((y, i) => cond(`${where}[${i}]`, y)); return; }
  for (const [k, v] of Object.entries(x)) {
    if (!CONDITION_KEYS.includes(k)) err(where, `unknown condition "${k}"`);
    else if (k === 'all' || k === 'any') v.forEach((y) => cond(where, y));
    else if (k === 'not') cond(where, v);
    else if (k === 'flag') flagsRead.set(v, where);
    else if (k === 'held') holdsRead.set(v, where);
    else if (REF[k] && !c[REF[k]][v]) err(where, `unknown ${k} "${v}"`);
  }
}

const FX = { clue: ['clue', 'clues'], pin: ['clue', 'clues'], giveItem: ['item', 'items'], takeItem: ['item', 'items'], startTalk: ['talk', 'talks'], startScript: ['script', 'scripts'], startVote: ['vote', 'votes'] };
function effects(where, list = []) {
  list.forEach((fx, i) => {
    const w = `${where}[${i}]`;
    if (!EFFECT_OPS.includes(fx.op)) { err(w, `unknown effect op "${fx.op}"`); return; }
    const ref = FX[fx.op];
    if (ref && !c[ref[1]][fx[ref[0]]]) err(w, `unknown ${ref[0]} "${fx[ref[0]]}"`);
    if (fx.op === 'clue') { learned.add(fx.clue); if (fx.to && fx.to !== 'here' && !TOWNIE_IDS.includes(fx.to)) err(w, `clue "to" must be a townie or "here"`); }
    if (fx.op === 'flag') flagsSet.add(fx.flag);
    if (fx.op === 'hold') holdsMade.add(fx.hold);
    cond(`${w}.if`, fx.if);
  });
}
const line = (where, say) => { if (typeof say === 'object' && !say.default && !TOWNIE_IDS.every((t) => say[t])) err(where, 'needs a "default" line or one for all four townies'); };
const reads = (where, r = {}) => Object.entries(r).forEach(([t, x]) => {
  if (!TOWNIE_IDS.includes(t)) err(where, `read for unknown townie "${t}"`);
  if (!x.text) err(where, `read for ${t} needs text`);
  if (x.clue) { learned.add(x.clue); if (!c.clues[x.clue]) err(where, `unknown clue "${x.clue}"`); }
  if (x.item && !c.items[x.item]) err(where, `unknown item "${x.item}"`);
});

// The river: every stretch has one way through, and no station can work it out alone.
function river() {
  const { stretches, grades, onComplete } = c.river;
  effects('river.onComplete', onComplete);
  if (!stretches?.length) err('river', 'needs a stretch');
  if (grades?.at(-1)?.atLeast !== 0 || grades.some((x, i) => i && x.atLeast >= grades[i - 1].atLeast)) err('river.grades', 'go from the most paint down, and the last one is "atLeast": 0');
  // A party can turn up with any mixture of the help, so every mixture has to be a stretch that works.
  (stretches ?? []).forEach((s) => {
    const changes = s.changes ?? [];
    changes.forEach((x, i) => {
      const w = `river/${s.id}.changes[${i}]`;
      cond(w, x.if);
      if (!x.if) err(w, 'needs an "if"');
      for (const k of Object.keys(x)) if (!['if', 'bow', 'light', 'radio', 'lines', 'most'].includes(k)) err(w, `cannot change "${k}"`);
      if (x.most !== undefined && !(Number.isInteger(x.most) && x.most > 0)) err(w, '"most" is 1 or more: if a mistake is free, one station is enough');
    });
    for (let mix = 0; mix < 2 ** changes.length; mix++) stretch(changes.reduce((out, x, i) => (mix & (1 << i) ? { ...out, ...x } : out), s));
  });
}

function stretch(s) {
  const w = `river/${s.id}`;
  if (!s.bow?.text || !s.bow.question) err(w, 'the bow needs "text" and a "question"');
  if (!Number.isInteger(s.bow?.answer) || s.bow.answer < 0) { err(w, 'the answer must be a whole number: even is port, odd is starboard'); return; }
  for (const x of ['port', 'starboard']) if (!s.light?.[x]?.text) { err(w, `the light finds nothing to say on the ${x} side`); return; }
  if (!s.radio?.call || !s.radio.reply) { err(w, 'the radio needs a "call" and a "reply"'); return; }
  if (![undefined, 'slow', 'full'].includes(s.radio.speed)) err(w, 'radio "speed" is "slow", "full", or left out');
  if (!s.radio.speed && Boolean(s.light.port.snag) === Boolean(s.light.starboard.snag)) err(w, 'nobody on the radio gives a speed, so exactly one side needs a "snag"');
  if (s.radio.speed === 'full' && s.light[s.bow.answer % 2 ? 'starboard' : 'port'].snag) err(w, 'the radio says full, and there is a snag on the clear side');
  for (const k of ['clean', 'side', 'speed', 'drift']) if (!s.lines?.[k]) err(w, `needs a line for "${k}"`);
}

for (const [id, loc] of Object.entries(c.locations)) {
  const w = `locations/${id}`;
  const grid = c.grids[id];
  if (loc.id !== id) err(w, `id "${loc.id}" must match the file name`);
  const home = loc.spawns.default;
  cond(`${w}.gathers`, loc.gathers?.if);
  if (loc.gathers && (!loc.gathers.if || !loc.gathers.locked)) err(w, '"gathers" needs an "if" and a "locked" line');
  for (const [n, [x, y]] of Object.entries(loc.spawns)) if (!isWalkable(grid, x, y)) err(w, `spawn ${n} is not walkable`);
  for (const e of loc.exits) {
    const to = c.locations[e.to];
    if (!to) err(w, `exit ${e.id} leads to missing location "${e.to}"`);
    else if (!to.spawns[e.spawn]) err(w, `exit ${e.id}: ${e.to} has no spawn "${e.spawn}"`);
    if (!e.label) err(w, `exit ${e.id} needs a label`);
    cond(`${w}/${e.id}`, e.if);
  }
  const seen = new Set();
  for (const t of [...loc.hotspots, ...loc.npcs]) {
    const tw = `${w}/${t.id}`;
    if (seen.has(t.id)) err(tw, 'duplicate id');
    seen.add(t.id);
    if (!t.approach || !findPath(grid, home, t.approach)) err(tw, 'approach point cannot be reached');
    else if (!isWalkable(grid, ...t.approach)) err(tw, 'approach point is not walkable');
    if (!t.look) err(tw, 'needs a look rule: everything deserves a line');
    if (t.sprite && !c.game.sprites[t.sprite]) err(tw, `unknown sprite "${t.sprite}"`);
    cond(tw, t.if);
    cond(tw, t.fresh);
    const lists = [...VERBS.filter((v) => t[v]).map((v) => [v, t[v]]), ...Object.entries(t.items ?? {}).map(([i, r]) => { if (!c.items[i]) err(tw, `unknown item "${i}"`); return [i, r]; })];
    for (const [v, rules] of lists) {
      rules.forEach((r, i) => { cond(`${tw}.${v}[${i}]`, r.if); if (r.say) line(`${tw}.${v}[${i}]`, r.say); effects(`${tw}.${v}[${i}]`, r.effects); });
      if (rules[rules.length - 1].if && v !== 'talk') err(`${tw}.${v}`, 'the last rule needs no "if", so there is always an answer');
    }
  }
  for (const t of loc.triggers ?? []) { cond(`${w}/${t.id}`, t.if); effects(`${w}/${t.id}`, t.effects); }
}

for (const [id, talk] of Object.entries(c.talks)) {
  const reach = new Set([talk.start, ...(talk.starts ?? []).map((s) => s.node)]);
  (talk.starts ?? []).forEach((s) => cond(`talks/${id}.starts`, s.if));
  cond(`talks/${id}.while`, talk.while);
  const go = (w, next) => { if (next) { reach.add(next); if (!talk.nodes[next]) err(w, `next "${next}" does not exist`); } };
  for (const [n, node] of Object.entries(talk.nodes)) {
    const w = `talks/${id}.${n}`;
    if (!c.townies[node.speaker] && !c.game.sprites[node.speaker]) err(w, `speaker "${node.speaker}" has no face`);
    effects(`${w}.onEnter`, node.onEnter);
    reads(w, node.reads);
    if (node.asks && !TOWNIE_IDS.includes(node.asks)) err(w, `asks unknown townie "${node.asks}"`);
    if (node.asks && !node.choices?.some((x) => JSON.stringify(x.if ?? {}).includes(`{"not":{"townie":"${node.asks}"}}`))) err(w, `asks ${node.asks}, so it needs a choice for when nobody is playing them`);
    const slots = node.statements ?? [node];
    if (node.statements) { go(w, node.onFail); if (!node.onFail) err(w, 'testimony needs onFail'); if (!slots.some((s) => s.present)) err(w, 'testimony can never be cracked'); }
    for (const s of slots) {
      if (!s.text) err(w, 'needs text');
      if (s !== node) { reads(`${w}.${s.id}`, s.reads); if (!s.press?.text) err(`${w}.${s.id}`, 'needs a press reply'); effects(`${w}.${s.id}.press`, s.press?.effects); }
      for (const p of s.present ?? []) { go(w, p.next); effects(w, p.effects); if (!c.clues[p.id] && !c.deductions[p.id] && !c.items[p.id]) err(w, `present "${p.id}" is not a clue, deduction or item`); }
    }
    if (!node.statements && !node.choices?.some((x) => !x.if && !x.once)) {
      const always = (node.choices ?? []).filter((x) => !x.once).length;
      if (!always) err(w, 'every choice can disappear: players would be stuck');
    }
    (node.choices ?? []).forEach((x) => { cond(w, x.if); effects(w, x.effects); go(w, x.next); });
  }
  for (const n of Object.keys(talk.nodes)) if (!reach.has(n)) err(`talks/${id}.${n}`, 'nothing leads here');
}

for (const [id, s] of Object.entries(c.scripts)) s.beats.forEach((b, i) => {
  b.cmds.forEach((x) => { if (!CMD_OPS.includes(x.op)) err(`scripts/${id}[${i}]`, `unknown command "${x.op}"`); if (x.op === 'taps' && !c.game.taps[x.pattern]) err(`scripts/${id}[${i}]`, `unknown tap pattern "${x.pattern}"`); });
  effects(`scripts/${id}[${i}]`, b.onComplete);
});
river();
effects('game.startEffects', c.game.startEffects);
c.game.ending.forEach((e, i) => { cond(`game.ending[${i}]`, e.if); if (!e.title || !e.text) err(`game.ending[${i}]`, 'needs a title and a text'); });
if (c.game.ending.at(-1).if) err('game.ending', 'the last one needs no "if", so there is always an ending');
for (const [id, v] of Object.entries(c.votes)) { v.options.forEach((o) => effects(`votes/${id}`, o.effects)); effects(`votes/${id}`, v.effects); }
const pairs = new Set();
for (const [id, d] of Object.entries(c.deductions)) {
  const notes = d.links ?? d.linksAny ?? [];
  if (Boolean(d.links) === Boolean(d.linksAny)) err(`deductions/${id}`, 'needs either "links" or "linksAny"');
  if (d.links && d.links.length !== 2) err(`deductions/${id}`, 'links exactly two notes');
  if (d.linksAny && d.linksAny.length < 3) err(`deductions/${id}`, '"linksAny" needs three notes or more; for two, use "links"');
  if (new Set(notes).size !== notes.length) err(`deductions/${id}`, 'lists the same note twice');
  notes.forEach((l) => { if (!c.clues[l] && !c.deductions[l]) err(`deductions/${id}`, `unknown note "${l}"`); });
  for (const key of notes.flatMap((a, i) => notes.slice(i + 1).map((b) => [a, b].sort().join('+')))) {
    if (pairs.has(key)) err(`deductions/${id}`, `another deduction already uses the pair ${key}`);
    pairs.add(key);
  }
  effects(`deductions/${id}`, d.effects);
}
c.objectives.forEach((o) => { cond(`objectives/${o.id}`, o.if); cond(`objectives/${o.id}`, o.done); if (!o.hint) err(`objectives/${o.id}`, 'needs a hint'); });
for (const [id, it] of Object.entries(c.items)) for (const r of it.combine ?? []) for (const x of [r.with, r.gives]) if (!c.items[x]) err(`items/${id}`, `unknown item "${x}"`);
// The Offers: every townie has one, both clues exist, and no needed deduction can depend on a withheld note.
const withheld = new Set();
for (const id of TOWNIE_IDS) {
  const o = c.offers[id];
  const w = `offers/${id}`;
  if (!o) { err('offers', `no offer for "${id}"`); continue; }
  for (const k of ['clue', 'confess']) {
    if (!c.clues[o[k]]) err(w, `unknown clue "${o[k]}" in "${k}"`);
    else learned.add(o[k]);
  }
  withheld.add(o.clue);
  if (o.confess !== `offer_${id}`) err(w, `"confess" must be "offer_${id}"`);
  if (!Array.isArray(o.pitch) || o.pitch.length === 0 || !o.pitch.every((t) => typeof t === 'string' && t)) err(w, 'pitch must be a list of lines');
  for (const r of ['take', 'refuse', 'wait', 'confess']) if (typeof o.replies?.[r] !== 'string' || !o.replies[r]) err(w, `replies.${r} needs text`);
}
for (const id of Object.keys(c.offers)) if (!TOWNIE_IDS.includes(id)) err('offers', `offer for unknown townie "${id}"`);
for (const [id, d] of Object.entries(c.deductions)) if (d.needed && (d.links ?? d.linksAny ?? []).filter((l) => !withheld.has(l)).length < 2) err(`deductions/${id}`, 'is needed, so it cannot depend on a note a townie can be paid to withhold');
for (const [id, k] of Object.entries(c.clues)) {
  if (!learned.has(id) && !k.later) err(`clues/${id}`, 'nobody can ever learn this');
  if (learned.has(id) && k.later) err(`clues/${id}`, `can be learned now, so take out "later": "${k.later}"`);
  if (k.taps && !c.game.taps[k.taps]) err(`clues/${id}`, `unknown tap pattern "${k.taps}"`);
}
for (const [f, w] of flagsRead) if (!flagsSet.has(f)) err(w, `reads flag "${f}" that nothing ever sets`);
for (const [h, w] of holdsRead) if (!holdsMade.has(h)) err(w, `needs hold "${h}" that nothing ever makes`);
const assets = JSON.parse(fs.readFileSync(path.join(DIR, 'assets.json'), 'utf8')).assets;
for (const [id, l] of Object.entries(c.locations)) { const a = assets.find((x) => x.id === `bg/${id}`); if (!a) err('assets.json', `no row for bg/${id}`); else if (a.size[0] !== l.size.w) err('assets.json', `bg/${id} is ${a.size[0]} wide, the location is ${l.size.w}`); }

if (errors.length) { errors.forEach((e) => console.error(e)); console.error(`\n${errors.length} data problem(s).`); process.exit(1); }
const n = (k) => Object.keys(c[k]).length;
console.log(`[PASS] Data ok: ${n('locations')} locations, ${n('talks')} talks, ${n('clues')} clues, ${n('deductions')} deductions, ${n('items')} items, ${n('scripts')} scripts.`);
