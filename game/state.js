// Party state: plain JSON-serialisable objects. No clocks, no sockets.
import { ERR, LIMITS, TOWNIE_IDS } from '../shared/protocol.js';
import { mendRiver } from './river.js';

export const SNAPSHOT_VERSION = 2;

export function createParty(content, { code, now }) {
  const start = content.game.startLocation;
  const [sx, sy] = content.locations[start].spawns.default;
  const townies = {};
  TOWNIE_IDS.forEach((id, i) => {
    townies[id] = {
      id, locationId: start, x: sx + i * 34, y: sy + (i % 2) * 14, facing: 'right', walk: null, intent: null,
      inventory: [...(content.townies[id].items ?? [])], notes: [], follow: null, hold: null,
    };
  });
  return {
    v: SNAPSHOT_VERSION, code, status: 'LOBBY', createdAt: now, hostPid: null, act: 1,
    players: {}, townies, flags: {}, states: {}, visited: [start], once: [],
    board: { pins: [], deductions: [], proposal: null, coldPid: null },
    talks: {}, offers: {}, vote: null, river: null, cutscene: null, queue: [], hints: {},
  };
}

export const fail = (code, message = '') => ({ ok: false, code, message });
export const ok = (data = {}) => ({ ok: true, ...data });

export const playerList = (party) => Object.values(party.players);
export const connected = (party) => playerList(party).filter((p) => p.connected);
export const controllerOf = (party, townieId) => playerList(party).find((p) => p.townieId === townieId) ?? null;
export const townieOf = (party, player) => party.townies[player.townieId];
export const towniesAt = (party, locationId) => Object.values(party.townies).filter((t) => t.locationId === locationId);

// A townie is free when nobody holds it, or when its player has dropped out. That way an absent
// friend's pockets can never lock the party out of the game.
export function isFree(party, townieId) {
  const c = controllerOf(party, townieId);
  return !c || !c.connected;
}

export function addPlayer(party, { token, name, townieId, now }) {
  if (playerList(party).length >= LIMITS.MAX_PLAYERS) {
    // Same name as someone who is away: they lost their tab. Give them their seat back.
    const seat = playerList(party).find((p) => !p.connected && p.name.toLowerCase() === name.toLowerCase());
    if (!seat) return fail(ERR.PARTY_FULL, 'Four players already. An away player can rejoin with the same name.');
    // The seat moves to the new token. The player record itself is kept.
    party.players = Object.fromEntries(playerList(party).map((p) => (p === seat ? [token, { ...p, token }] : [p.token, p])));
    setConnected(party, party.players[token], true, now);
    return ok({ pid: seat.pid });
  }
  const pick = townieId ?? TOWNIE_IDS.find((id) => isFree(party, id));
  if (!pick || !isFree(party, pick)) return fail(ERR.TOWNIE_TAKEN, 'Someone already plays that townie.');
  const pid = `p${playerList(party).length + 1}`;
  release(party, pick);
  party.players[token] = { token, pid, name, townieId: pick, connected: true, lastSeen: now };
  party.hostPid ??= pid;
  settleFollowers(party);
  return ok({ pid });
}

function release(party, townieId) {
  const c = controllerOf(party, townieId);
  if (c) c.townieId = null;
}

export function takeTownie(party, player, townieId) {
  if (player.townieId === townieId) return ok();
  if (!isFree(party, townieId)) return fail(ERR.TOWNIE_TAKEN, 'Someone already plays that townie.');
  const old = player.townieId;
  release(party, townieId);
  player.townieId = townieId;
  party.townies[townieId].follow = null;
  if (old && party.townies[old].hold === null) party.townies[old].follow = player.pid;
  settleFollowers(party);
  return ok();
}

export function setConnected(party, player, isConnected, now) {
  player.connected = isConnected;
  player.lastSeen = now;
  if (isConnected && player.townieId === null) player.townieId = TOWNIE_IDS.find((id) => isFree(party, id)) ?? null;
  if (!connected(party).some((p) => p.pid === party.hostPid)) party.hostPid = connected(party)[0]?.pid ?? party.hostPid;
  settleFollowers(party);
}

// Every townie without a player tags along with the host unless told to stay put.
export function settleFollowers(party) {
  for (const t of Object.values(party.townies)) {
    const c = controllerOf(party, t.id);
    if (c?.connected) { t.follow = null; continue; }
    const leader = playerList(party).find((p) => p.pid === t.follow && p.connected);
    if (!leader && t.follow !== 'stay') t.follow = party.hostPid;
  }
}

export const followersOf = (party, pid, locationId) => Object.values(party.townies)
  .filter((t) => t.follow === pid && t.locationId === locationId && t.hold === null && isFree(party, t.id));

// You speak for yourself and for the townies who tag along with you.
export const packOf = (party, player) => [party.townies[player.townieId], ...followersOf(party, player.pid, party.townies[player.townieId].locationId)];

export const serialize = (party) => JSON.parse(JSON.stringify(party));

export function hydrate(content, snapshot) {
  if (snapshot?.v !== SNAPSHOT_VERSION) throw new Error(`snapshot version ${snapshot?.v} is not supported`);
  if (!/^[A-Z]{4}$/.test(snapshot.code ?? '')) throw new Error('snapshot has no party code');
  const party = { ...createParty(content, { code: snapshot.code, now: 0 }), ...serialize(snapshot) };
  for (const id of TOWNIE_IDS) {
    const t = party.townies[id];
    if (!t || !content.locations[t.locationId]) throw new Error(`snapshot townie "${id}" is broken`);
    if (t.walk) [t.x, t.y] = t.walk.path[t.walk.path.length - 1];
    t.walk = null;
    t.intent = null;
    t.inventory = t.inventory.filter((i) => content.items[i]).slice(0, LIMITS.INVENTORY_SLOTS);
    t.notes = t.notes.filter((c) => content.clues[c]);
  }
  party.board.pins = party.board.pins.filter((p) => content.clues[p.id]);
  party.board.deductions = party.board.deductions.filter((d) => content.deductions[d]);
  party.talks = {};
  party.river = mendRiver(content, party.river);
  party.offers = Object.fromEntries(Object.entries(party.offers ?? {}).filter(([id]) => TOWNIE_IDS.includes(id) && content.offers[id]));
  for (const p of playerList(party)) p.connected = false;
  return party;
}
