// Walking, exits, map travel, hotspots, NPCs and items.
import { findPath, isWalkable } from '../shared/pathfinding.js';
import { pathLength, positionAlongPath, facingFromDelta } from '../shared/geometry.js';
import { ERR, EV, LIMITS } from '../shared/protocol.js';
import { fail, ok, townieOf, followersOf, towniesAt, packOf } from './state.js';
import { applyEffects, passes, pickLine, hasRoom } from './effects.js';

export function currentPos(townie, now) {
  if (!townie.walk) return { x: townie.x, y: townie.y };
  const p = positionAlongPath(townie.walk.path, townie.walk.speed, now - townie.walk.t0);
  return { x: p.x, y: p.y };
}

function halt(g, party, t) {
  const { x, y } = currentPos(t, g.now());
  Object.assign(t, { x, y, walk: null, intent: null });
  g.cancel(party, `walk:${t.id}`);
}

export function startWalk(g, party, t, to, intent = null) {
  const from = currentPos(t, g.now());
  const path = findPath(g.content.grids[t.locationId], [from.x, from.y], to);
  if (!path) return fail(ERR.NOT_WALKABLE);
  halt(g, party, t);
  t.hold = null; // stepping away lets go of whatever you were holding
  const len = pathLength(path);
  if (len < 4) { if (intent) runIntent(g, party, t, intent); return ok(); }
  const last = path[path.length - 1];
  const prev = path[path.length - 2];
  t.facing = facingFromDelta(last[0] - prev[0], last[1] - prev[1], t.facing);
  t.walk = { path, speed: LIMITS.WALK_SPEED, t0: g.now() };
  t.intent = intent;
  g.schedule(party, `walk:${t.id}`, (len / LIMITS.WALK_SPEED) * 1000, () => arrive(g, party, t.id));
  return ok();
}

export function arrive(g, party, townieId) {
  const t = party.townies[townieId];
  if (!t.walk) return;
  const [x, y] = t.walk.path[t.walk.path.length - 1];
  const { intent } = t;
  Object.assign(t, { x, y, walk: null, intent: null });
  if (intent) runIntent(g, party, t, intent);
}

function runIntent(g, party, t, intent) {
  if (intent.kind === 'exit') return enter(g, party, t, intent.to, intent.spawn);
  return act(g, party, t, intent);
}

function place(g, party, t, locationId, spawn, offset) {
  const loc = g.content.locations[locationId];
  const [x, y] = loc.spawns[spawn] ?? loc.spawns.default;
  halt(g, party, t);
  const nx = x + offset * 26;
  const spot = isWalkable(g.content.grids[locationId], nx, y) ? nx : x;
  Object.assign(t, { locationId, x: spot, y: y + (offset % 2) * 10, hold: null });
  if (!isWalkable(g.content.grids[locationId], t.x, t.y)) t.y = y;
}

// A place that `gathers` has everybody in it for as long as its condition is true, and nobody can leave: Saturday, on the
// courthouse steps. The absent come too, and so does anybody who was told to stay put.
export const gatheredAt = (g, party) => Object.values(g.content.locations).find((l) => l.gathers && passes(party, 'remy', l.gathers.if)) ?? null;

export function gather(g, party) {
  const loc = gatheredAt(g, party);
  if (!loc) return;
  Object.values(party.townies).forEach((t, i) => { if (t.locationId !== loc.id) place(g, party, t, loc.id, 'default', i); });
  if (!party.visited.includes(loc.id)) party.visited.push(loc.id);
}

export function enter(g, party, t, locationId, spawn) {
  const leader = Object.values(party.players).find((p) => p.townieId === t.id);
  const pack = leader ? followersOf(party, leader.pid, t.locationId) : [];
  const [sx] = g.content.locations[locationId].spawns[spawn] ?? g.content.locations[locationId].spawns.default;
  const crowd = towniesAt(party, locationId).filter((x) => Math.abs(currentPos(x, g.now()).x - sx) < 90).length;
  [t, ...pack].forEach((x, i) => place(g, party, x, locationId, spawn, crowd + i)); // line up, do not stack
  if (!party.visited.includes(locationId)) party.visited.push(locationId);
  fireTriggers(g, party, t);
}

function fireTriggers(g, party, t) {
  for (const tr of g.content.locations[t.locationId].triggers ?? []) {
    const key = `trigger:${t.locationId}:${tr.id}`;
    if (party.once.includes(key) || !passes(party, t.id, tr.if)) continue;
    party.once.push(key);
    applyEffects(g, party, t.id, tr.effects);
  }
}

export const targetsOf = (loc) => [...loc.hotspots, ...loc.npcs];

export function visibleTargets(g, party, townieId) {
  const loc = g.content.locations[party.townies[townieId].locationId];
  return targetsOf(loc).filter((x) => passes(party, townieId, x.if));
}

export function act(g, party, t, { targetId, verb, itemId }) {
  const target = visibleTargets(g, party, t.id).find((x) => x.id === targetId);
  if (!target) return fail(ERR.NOT_HERE);
  const rules = itemId ? target.items?.[itemId] : target[verb];
  if (itemId && !t.inventory.includes(itemId)) return fail(ERR.NO_ITEM);
  const rule = (rules ?? []).find((r) => passes(party, t.id, r.if));
  if (!rule) {
    g.toTownie(party, t.id, EV.SAY, { who: t.id, text: pickLine(g.content.game.defaults[itemId ? 'item' : verb], t.id) });
    return ok();
  }
  // Rules that teach a clue whisper to the finder. Everything else is said out loud.
  const secret = (rule.effects ?? []).some((e) => e.op === 'clue' && !e.to);
  if (rule.say) {
    const line = { who: rule.who ?? t.id, text: pickLine(rule.say, t.id) };
    if (secret) g.toTownie(party, t.id, EV.SAY, line);
    else g.toLocation(party, t.locationId, EV.SAY, line);
  }
  applyEffects(g, party, t.id, rule.effects);
  return ok();
}

// Townies tagging along keep a few steps behind whoever they follow.
function trail(g, party, player, [x, y]) {
  const t = townieOf(party, player);
  const side = currentPos(t, g.now()).x < x ? -1 : 1;
  followersOf(party, player.pid, t.locationId).forEach((f, i) => startWalk(g, party, f, [x + side * 32 * (i + 1), y + (i % 2 ? 8 : -8)]));
}

export const worldHandlers = {
  [EV.MOVE_TO](g, party, player, { x, y }) {
    const res = startWalk(g, party, townieOf(party, player), [x, y]);
    if (res.ok) trail(g, party, player, [x, y]);
    return res;
  },

  [EV.EXIT_USE](g, party, player, { exitId }) {
    const t = townieOf(party, player);
    const exit = g.content.locations[t.locationId].exits.find((e) => e.id === exitId);
    if (!exit) return fail(ERR.NOT_HERE);
    if (!passes(party, t.id, exit.if)) return fail(ERR.LOCKED, exit.locked ?? 'Not yet.');
    const { rect: [rx, ry, rw, rh] } = exit;
    return startWalk(g, party, t, [rx + rw / 2, ry + rh / 2], { kind: 'exit', to: exit.to, spawn: exit.spawn });
  },

  [EV.TRAVEL](g, party, player, { locationId }) {
    const t = townieOf(party, player);
    if (!party.visited.includes(locationId)) return fail(ERR.LOCKED, 'Nobody has found the way there yet.');
    const only = gatheredAt(g, party);
    if (only && only.id !== locationId) return fail(ERR.LOCKED, only.gathers.locked);
    if (t.locationId !== locationId) enter(g, party, t, locationId, 'default');
    return ok();
  },

  [EV.ACT](g, party, player, payload) {
    const t = townieOf(party, player);
    const target = visibleTargets(g, party, t.id).find((x) => x.id === payload.targetId);
    if (!target) return fail(ERR.NOT_HERE);
    if (payload.verb === 'look' && !payload.itemId) return act(g, party, t, payload);
    const res = startWalk(g, party, t, target.approach, { kind: 'act', ...payload });
    trail(g, party, player, target.approach);
    return res;
  },

  [EV.ITEM_GIVE](g, party, player, { townieId, itemId, from }) {
    // `from` lets you take something out of the pockets of a townie who tags along with you.
    const t = from ? packOf(party, player).find((x) => x.id === from) : townieOf(party, player);
    if (!t) return fail(ERR.NOT_HERE);
    const to = party.townies[townieId];
    if (!t.inventory.includes(itemId)) return fail(ERR.NO_ITEM);
    if (to.id === t.id || !towniesAt(party, t.locationId).includes(to)) return fail(ERR.NOT_HERE, 'They are not here.');
    if (!hasRoom(g, to, itemId)) return fail(ERR.INVENTORY_FULL, 'Their pockets are full.');
    t.inventory = t.inventory.filter((i) => i !== itemId);
    to.inventory.push(itemId);
    g.toTownie(party, to.id, EV.NOTICE, { kind: 'item', itemId, title: g.content.items[itemId].name, townieId: to.id });
    return ok();
  },

  [EV.ITEM_COMBINE](g, party, player, { a, b }) {
    const t = townieOf(party, player);
    if (!t.inventory.includes(a) || !t.inventory.includes(b)) return fail(ERR.NO_ITEM);
    const recipe = [[a, b], [b, a]].flatMap(([x, y]) => (g.content.items[x].combine ?? []).filter((r) => r.with === y))[0];
    if (!recipe) { g.toTownie(party, t.id, EV.SAY, { who: t.id, text: 'Those two have nothing to say to each other.' }); return ok(); }
    if (recipe.townie && recipe.townie !== t.id) { g.toTownie(party, t.id, EV.SAY, { who: t.id, text: pickLine(recipe.refuse, t.id) }); return ok(); }
    t.inventory = t.inventory.filter((i) => i !== a && i !== b);
    t.inventory.push(recipe.gives);
    g.toLocation(party, t.locationId, EV.SAY, { who: t.id, text: pickLine(recipe.say, t.id) });
    return ok();
  },
};
