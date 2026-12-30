// game/debug.js: applies debug jump patches to party state.
import { LIMITS } from '../shared/protocol.js';

export function applyDebugJump(g, party, payload) {
  if (payload.act !== undefined) {
    party.act = payload.act;
  }
  if (payload.locationId && g.content.locations[payload.locationId]) {
    const locId = payload.locationId;
    const [sx, sy] = g.content.locations[locId].spawns.default;
    Object.values(party.townies).forEach((t, i) => {
      t.locationId = locId;
      t.x = sx + (i * 34);
      t.y = sy + (i % 2) * 14;
      t.walk = null;
      t.intent = null;
      t.hold = null;
    });
    if (!party.visited.includes(locId)) {
      party.visited.push(locId);
    }
  }
  if (payload.flag !== undefined) {
    party.flags[payload.flag] = payload.value ?? true;
  }
  if (payload.flags && typeof payload.flags === 'object') {
    Object.assign(party.flags, payload.flags);
  }
  const itemsToAdd = [];
  if (payload.itemId) itemsToAdd.push(payload.itemId);
  if (Array.isArray(payload.items)) itemsToAdd.push(...payload.items);
  if (itemsToAdd.length > 0) {
    Object.values(party.townies).forEach((t) => {
      for (const itemId of itemsToAdd) {
        if (g.content.items[itemId] && !t.inventory.includes(itemId) && t.inventory.length < LIMITS.INVENTORY_SLOTS) {
          t.inventory.push(itemId);
        }
      }
    });
  }
  party.talks = {};
  party.vote = null;
  party.river = null;
  party.cutscene = null;
  if (payload.scriptId) {
    g.script.start(party, payload.scriptId);
  }
  return { ok: true };
}
