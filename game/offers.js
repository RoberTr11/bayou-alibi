// The Offers: Tolliver's private meeting with each townie (docs/GAME_DESIGN.md section 9).
// party.offers[townieId] = { state, clue }. No entry means the meeting has not happened yet.
//   pending -> take -> taken -> (confess) -> confessed      refuse and wait never tell the group anything.
// While taken, that townie cannot pin `clue`. Nobody else's view changes at all.
import { ERR, EV, TOWNIE_IDS } from '../shared/protocol.js';
import { fail, ok, connected, controllerOf, packOf } from './state.js';
import { pickLine } from './effects.js';

export const blockedMessage = 'You open your mouth. Nothing comes out. Not tonight.';
const NEXT = { take: 'taken', refuse: 'refused', wait: 'wait' };

export const stateOf = (party, townieId) => party.offers[townieId]?.state ?? 'pending';

/** False only while this townie is holding back this exact note. */
export const canPin = (party, townieId, clueId) => {
  const o = party.offers[townieId];
  return !(o?.state === 'taken' && o.clue === clueId);
};

// Whose meetings this player sits through. Alone in the party, you get all four, one at a time.
// With friends, nobody ever answers for a seat that belongs to someone else.
function seatsOf(party, player) {
  const alone = connected(party).length === 1;
  return [player.townieId, ...(alone ? TOWNIE_IDS.filter((id) => id !== player.townieId && !controllerOf(party, id)) : [])];
}

/** The meeting on this player's screen: an undecided one first, then one they asked time for. */
export function meetingFor(party, player) {
  if (party.act < 2 || !player.townieId || party.flags.saturday) return null; // on Saturday he has stopped asking
  const seats = seatsOf(party, player);
  const id = seats.find((s) => stateOf(party, s) === 'pending') ?? seats.find((s) => stateOf(party, s) === 'wait');
  return id ? { townieId: id, state: stateOf(party, id) } : null;
}

const confessor = (g, party, player) => packOf(party, player)
  .find((t) => stateOf(party, t.id) === 'taken' && t.locationId === g.content.game.boardLocation) ?? null;

/** What this one browser may know about offers. Null for everybody with nothing to decide or confess. */
export function offerView(g, party, player) {
  if (party.act < 2 || !player.townieId) return null;
  const m = meetingFor(party, player);
  const c = confessor(g, party, player);
  if (!m && !c) return null;
  return { meeting: m && { ...m, name: g.content.townies[m.townieId].name.split(' ')[0], pitch: g.content.offers[m.townieId].pitch }, confess: c?.id ?? null };
}

function confess(g, party, player) {
  const t = confessor(g, party, player);
  if (!t) {
    const holding = packOf(party, player).some((x) => stateOf(party, x.id) === 'taken');
    return holding ? fail(ERR.NOT_HERE, 'The board is at the Dixie Drive-In.') : fail(ERR.WRONG_STATE, 'You have nothing to confess.');
  }
  const def = g.content.offers[t.id];
  party.offers[t.id].state = 'confessed';
  if (!party.board.pins.some((p) => p.id === def.confess)) party.board.pins.push({ id: def.confess, by: t.id, cb: false });
  g.toParty(party, EV.NOTICE, { kind: 'pin', by: g.content.townies[t.id].name.split(' ')[0], title: g.content.clues[def.confess].title, cb: false });
  return ok({ reply: pickLine(def.replies.confess, t.id) });
}

export const offerHandlers = {
  [EV.OFFER_CHOOSE](g, party, player, { choice }) {
    if (party.act < 2) return fail(ERR.WRONG_STATE, 'Not yet.');
    if (choice === 'confess') return confess(g, party, player);
    const m = meetingFor(party, player);
    if (!m) return fail(ERR.WRONG_STATE, 'Nobody is waiting for an answer.');
    const def = g.content.offers[m.townieId];
    party.offers[m.townieId] = { state: NEXT[choice], clue: def.clue };
    return ok({ reply: def.replies[choice] });
  },
};
