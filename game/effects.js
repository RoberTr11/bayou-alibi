// Applies data-file effects to a party. `who` is the townie id that triggered them.
import { evaluate } from '../shared/conditions.js';
import { LIMITS, EV } from '../shared/protocol.js';
import { towniesAt } from './state.js';

// What a townie told Tolliver, as flags the data can ask about: offer_<townie>_taken while they are keeping quiet, and
// offer_<townie>_refused once they have said no to him, or confessed. Worked out here and never stored. Never put them in a view.
function offerFlags(party) {
  const out = {};
  for (const id in party.offers) {
    const { state } = party.offers[id];
    if (state === 'taken') out[`offer_${id}_taken`] = true;
    if (state === 'refused' || state === 'confessed') out[`offer_${id}_refused`] = true;
  }
  return out;
}

export function condContext(party, townieId) {
  const t = party.townies[townieId];
  return {
    flags: party.flags,
    offers: offerFlags(party),
    act: party.act,
    notes: t?.notes ?? [],
    pinned: party.board.pins.map((p) => p.id),
    deductions: party.board.deductions,
    inventory: t?.inventory ?? [],
    partyItems: Object.values(party.townies).flatMap((x) => x.inventory),
    townieId,
    holds: Object.values(party.townies).filter((x) => x.hold && x.id !== townieId).map((x) => x.hold),
    here: t ? towniesAt(party, t.locationId).map((x) => x.id) : [],
  };
}

export const passes = (party, townieId, cond) => evaluate(cond, condContext(party, townieId));

// A line may be one string, or a map of townie id -> string with a default.
export const pickLine = (say, townieId) => (typeof say === 'string' ? say : say[townieId] ?? say.default);

export function learn(g, party, townieId, clueId) {
  const t = party.townies[townieId];
  const known = t.notes.includes(clueId) || party.board.pins.some((p) => p.id === clueId);
  if (known) return false;
  t.notes.push(clueId);
  const clue = g.content.clues[clueId];
  g.toTownie(party, townieId, EV.NOTICE, { kind: 'clue', clueId, title: clue.title, text: clue.text, townieId });
  return true;
}

export function slotsUsed(g, townie) {
  return townie.inventory.reduce((n, id) => n + (g.content.items[id].slots ?? 1), 0);
}

export function hasRoom(g, townie, itemId) {
  return slotsUsed(g, townie) + (g.content.items[itemId].slots ?? 1) <= LIMITS.INVENTORY_SLOTS;
}

// Story items are never refused: a full pocket passes the item to whoever has room.
export function giveItem(g, party, townieId, itemId) {
  if (Object.values(party.townies).some((t) => t.inventory.includes(itemId))) return;
  const t = party.townies[townieId];
  const holder = hasRoom(g, t, itemId) ? t : Object.values(party.townies).find((x) => hasRoom(g, x, itemId)) ?? t;
  holder.inventory.push(itemId);
  g.toTownie(party, holder.id, EV.NOTICE, { kind: 'item', itemId, title: g.content.items[itemId].name, townieId: holder.id });
}

const OPS = {
  clue(g, party, who, fx) {
    const targets = fx.to === 'here' ? towniesAt(party, party.townies[who].locationId).map((t) => t.id) : [fx.to ?? who];
    for (const id of targets) learn(g, party, id, fx.clue);
  },
  pin(g, party, who, fx) {
    if (!party.board.pins.some((p) => p.id === fx.clue)) party.board.pins.push({ id: fx.clue, by: who });
  },
  flag(g, party, who, fx) { party.flags[fx.flag] = fx.value ?? true; },
  unflag(g, party, who, fx) { delete party.flags[fx.flag]; },
  giveItem(g, party, who, fx) { giveItem(g, party, who, fx.item); },
  takeItem(g, party, who, fx) {
    for (const t of Object.values(party.townies)) t.inventory = t.inventory.filter((i) => i !== fx.item);
  },
  setState(g, party, who, fx) { party.states[fx.target] = fx.state; },
  startTalk(g, party, who, fx) { g.talk.start(party, who, fx.talk); },
  startScript(g, party, who, fx) { g.script.start(party, fx.script, who); },
  startVote(g, party, who, fx) { g.vote.start(party, fx.vote); },
  startRiver(g, party, who) { g.river.start(party, who); },
  advanceAct(g, party, who, fx) { party.act = fx.act; },
  hold(g, party, who, fx) { party.townies[who].hold = fx.hold; },
  cue(g, party, who, fx) { g.toLocation(party, party.townies[who].locationId, EV.CUE, { key: fx.key }); },
  say(g, party, who, fx) {
    g.toLocation(party, party.townies[who].locationId, EV.SAY, { who: fx.who ?? who, text: pickLine(fx.text, who) });
  },
};

export function applyEffects(g, party, who, effects = []) {
  for (const fx of effects) {
    if (fx.if && !passes(party, who, fx.if)) continue;
    const op = OPS[fx.op];
    if (!op) throw new Error(`Unknown effect op "${fx.op}"`);
    op(g, party, who, fx);
  }
}
