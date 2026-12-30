// The filtered picture of the world one player is allowed to see. This is the ONLY thing browsers
// get, so anything missing here is a secret, and anything here is always complete after a reconnect.
import { VERBS } from '../shared/protocol.js';
import { playerList, controllerOf, towniesAt, packOf } from './state.js';
import { passes, slotsUsed } from './effects.js';
import { visibleTargets } from './world.js';
import { openChoices } from './talk.js';
import { audience } from './script.js';
import { offerView } from './offers.js';
import { riverView } from './river.js';

const clueCard = (g, id) => {
  const { title, text, taps } = g.content.clues[id];
  return { id, title, text, taps: taps ? g.content.game.taps[taps] : undefined };
};

function talkView(g, party, player, t) {
  const talk = party.talks[t.locationId];
  if (!talk) return null;
  const node = g.content.talks[talk.id].nodes[talk.node];
  const slot = node.statements ? node.statements[talk.page] : node;
  const { only, outside } = g.content.talks[talk.id];
  // Talking to someone only one townie can perceive: the rest just see her talking to thin air.
  if (only && t.id !== only) {
    return {
      key: `${talk.id}:${talk.node}`, speaker: only, name: g.content.townies[only].name, mood: 'calm', text: node.outside ?? outside, floor: talk.floor,
      testimony: null, choices: [], canPresent: false, mustFinish: false, reads: [], others: [], reply: null, suggest: {}, outside: true,
    };
  }
  // You see your own townie's read, plus those of townies who tag along with you.
  const reads = towniesAt(party, t.locationId)
    .filter((x) => slot.reads?.[x.id] && (x.id === t.id || x.follow === player.pid))
    .map((x) => ({ townieId: x.id, text: slot.reads[x.id].text }));
  const others = towniesAt(party, t.locationId).filter((x) => slot.reads?.[x.id] && !reads.some((r) => r.townieId === x.id)).map((x) => x.id);
  return {
    key: `${talk.id}:${talk.node}:${talk.page}`,
    speaker: node.speaker, name: node.name, mood: slot.mood ?? node.mood ?? 'calm', text: slot.text, floor: talk.floor,
    testimony: node.statements ? { page: talk.page, of: node.statements.length, patience: talk.patience, max: node.patience ?? 4, title: node.title } : null,
    choices: openChoices(party, talk, node).map((c) => ({ i: c.i, label: c.label })),
    canPresent: Boolean(node.statements || node.present), mustFinish: Boolean(node.mustFinish),
    reads, others, reply: talk.reply, suggest: talk.suggest,
  };
}

function voteView(g, party, player) {
  if (!party.vote) return null;
  const def = g.content.votes[party.vote.id];
  const { cast, result } = party.vote;
  return {
    id: party.vote.id, question: def.question, note: def.note, options: def.options.map(({ id, label, sub }) => ({ id, label, sub })),
    mine: cast[player.pid] ?? null, castBy: Object.keys(cast), result: result && { ...result, casts: cast },
  };
}

function boardView(g, party) {
  const { deductions } = g.content;
  return {
    pins: party.board.pins.map((p) => ({ ...p, ...clueCard(g, p.id) })),
    deductions: party.board.deductions.map((id) => ({ id, title: deductions[id].title, text: deductions[id].text })),
    proposal: party.board.proposal && { a: party.board.proposal.a, b: party.board.proposal.b, by: party.board.proposal.by, pid: party.board.proposal.pid },
    coldPid: party.board.coldPid,
  };
}

export function currentObjective(g, party) {
  const who = party.hostPid && playerList(party).find((p) => p.pid === party.hostPid)?.townieId;
  return g.content.objectives.find((o) => passes(party, who ?? 'remy', o.if) && !passes(party, who ?? 'remy', o.done)) ?? null;
}

// Only the ending that was won, and never the `if` that picked it. Saves from Episode 2 still have theirs.
function endingView(g, party) {
  if (!party.flags.episode_over) return null;
  const { title, text } = g.content.game.ending.find((e) => passes(party, 'remy', e.if));
  return { title, text, found: party.board.deductions.length, total: Object.keys(g.content.deductions).length };
}

export function viewFor(g, party, player) {
  const t = party.townies[player.townieId];
  const objective = currentObjective(g, party);
  const base = {
    epoch: g.epoch, time: g.now(), code: party.code, status: party.status, act: party.act,
    you: { pid: player.pid, name: player.name, townieId: player.townieId, host: player.pid === party.hostPid },
    players: playerList(party).map((p) => ({ pid: p.pid, name: p.name, townieId: p.townieId, connected: p.connected, host: p.pid === party.hostPid })),
  };
  if (!t) return base;
  const here = t.locationId;
  return {
    ...base,
    locationId: here,
    townies: Object.values(party.townies).map((x) => {
      const c = controllerOf(party, x.id);
      const pub = { id: x.id, locationId: x.locationId, pid: c?.connected ? c.pid : null, follow: x.follow, hold: x.hold, items: x.inventory.length };
      if (!pub.pid && x.locationId === here && x.follow === player.pid) pub.carry = x.inventory;
      return x.locationId === here ? { ...pub, x: x.x, y: x.y, facing: x.facing, walk: x.walk } : pub;
    }),
    targets: visibleTargets(g, party, t.id).map((x) => ({
      id: x.id, state: party.states[x.id] ?? x.state ?? 'default', verbs: VERBS.filter((v) => x[v]), fresh: Boolean(x.fresh && passes(party, t.id, x.fresh)),
    })),
    exits: g.content.locations[here].exits.map((e) => ({ id: e.id, open: passes(party, t.id, e.if) })),
    visited: party.visited,
    pockets: { items: t.inventory, used: slotsUsed(g, t) },
    notes: packOf(party, player).flatMap((x) => x.notes.map((id) => ({ id, by: x.id }))).filter((n, i, all) => all.findIndex((m) => m.id === n.id) === i).map(({ id, by }) => ({ ...clueCard(g, id), by, pinned: party.board.pins.some((p) => p.id === id) })),
    board: boardView(g, party),
    objective: objective && { id: objective.id, text: objective.text, hint: party.hints[objective.id] ? objective.hint : null },
    talk: talkView(g, party, player, t),
    vote: voteView(g, party, player),
    offer: offerView(g, party, player),
    river: riverView(g, party, player),
    film: party.cutscene ? { mine: audience(g, party).includes(player), skips: party.cutscene.skips.length } : null,
    ending: endingView(g, party),
  };
}
