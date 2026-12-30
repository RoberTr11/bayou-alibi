// Turns raw JSON (from disk or from the demo bundle) into indexed, frozen content.
import { buildGrid } from '../shared/pathfinding.js';

export const PARTS = ['game', 'townies', 'items', 'clues', 'deductions', 'votes', 'objectives', 'offers', 'river'];
export const FOLDERS = ['locations', 'talks', 'scripts'];

export function buildContent(raw) {
  for (const k of [...PARTS, ...FOLDERS]) if (!raw[k]) throw new Error(`content: "${k}" is missing`);
  const grids = {};
  for (const [id, loc] of Object.entries(raw.locations)) grids[id] = buildGrid(loc);
  if (!raw.locations[raw.game.startLocation]) throw new Error(`content: startLocation "${raw.game.startLocation}" is missing`);
  return { ...raw, grids };
}

// What a browser is allowed to download: shapes and names. Never rules, clues, talks or scripts.
export function publicContent(content) {
  const locations = {};
  for (const [id, l] of Object.entries(content.locations)) {
    locations[id] = {
      id, name: l.name, size: l.size, scale: l.scale, backdrop: l.backdrop, mood: l.mood, map: l.map, props: l.props ?? [],
      exits: l.exits.map(({ id: eid, rect, to, label }) => ({ id: eid, rect, to, label })),
      targets: [
        ...l.hotspots.map(({ id: hid, name, rect }) => ({ id: hid, name, rect })),
        ...l.npcs.map(({ id: nid, name, pos, sprite, facing }) => ({ id: nid, name, pos, sprite, facing, npc: true })),
      ],
    };
  }
  return { title: content.game.title, boardLocation: content.game.boardLocation, townies: content.townies, items: content.items, locations, sprites: content.game.sprites ?? {} };
}
