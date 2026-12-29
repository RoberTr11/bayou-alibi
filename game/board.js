// The corkboard: private notes become shared pins, two pins become a deduction, a deduction becomes a vote.
import { ERR, EV } from '../shared/protocol.js';
import { fail, ok, townieOf, connected, packOf } from './state.js';
import { applyEffects } from './effects.js';
import { canPin, blockedMessage } from './offers.js';

const nameOf = (g, id) => g.content.townies[id].name.split(' ')[0];

// `links` is one exact pair. `linksAny` is a longer list, and any two different notes from it will do.
const ties = (d, a, b) => a !== b && [a, b].every((id) => (d.links ?? d.linksAny).includes(id));

function resolve(g, party) {
  const { a, b, by } = party.board.proposal;
  party.board.proposal = null;
  const match = Object.entries(g.content.deductions).find(([, d]) => ties(d, a, b));
  if (match && !party.board.deductions.includes(match[0])) {
    const [id, d] = match;
    party.board.deductions.push(id);
    party.board.coldPid = null;
    g.toParty(party, EV.NOTICE, { kind: 'deduction', id, title: d.title, text: d.text, links: [a, b] });
    applyEffects(g, party, by, d.effects);
    return ok({ hit: true });
  }
  const jokes = g.content.game.defaults.string;
  const text = match ? 'That string is already up.' : jokes[(party.once.length + a.length + b.length) % jokes.length];
  // A wrong guess hands the string to somebody else, so one player cannot brute-force the board.
  party.board.coldPid = connected(party).length > 1 && !match ? Object.values(party.players).find((p) => p.townieId === by)?.pid ?? null : null;
  g.toParty(party, EV.NOTICE, { kind: 'wrong', title: 'The string snaps.', text });
  return ok({ hit: false });
}

export const boardHandlers = {
  [EV.CLUE_PIN](g, party, player, { clueId, via }) {
    const holders = packOf(party, player).filter((x) => x.notes.includes(clueId));
    if (holders.length === 0) return fail(ERR.NO_ITEM);
    if (party.board.pins.some((p) => p.id === clueId)) return ok();
    // A note somebody was paid to hold back stays in that townie's pocket. A friend who found it too may still pin it.
    const t = holders.find((x) => canPin(party, x.id, clueId));
    if (!t) return fail(ERR.LOCKED, blockedMessage);
    if (via === 'hand' && t.locationId !== g.content.game.boardLocation) return fail(ERR.NOT_HERE, 'The board is at the Dixie Drive-In.');
    party.board.pins.push({ id: clueId, by: t.id, cb: via === 'cb' });
    if (via === 'cb') party.flags.cb_used = true; // channel 19 has other listeners
    g.toParty(party, EV.NOTICE, { kind: 'pin', by: nameOf(g, t.id), title: g.content.clues[clueId].title, cb: via === 'cb' });
    return ok();
  },

  [EV.BOARD_LINK](g, party, player, { a, b }) {
    const t = townieOf(party, player);
    if (t.locationId !== g.content.game.boardLocation) return fail(ERR.NOT_HERE, 'Somebody has to stand at the board to tie the string.');
    const have = [...party.board.pins.map((p) => p.id), ...party.board.deductions];
    if (!have.includes(a) || !have.includes(b)) return fail(ERR.NO_ITEM);
    if (party.board.coldPid === player.pid) return fail(ERR.LOCKED, 'You snapped the last string. Let somebody else tie one.');
    party.board.proposal = { a, b, by: t.id, pid: player.pid };
    return connected(party).length === 1 ? resolve(g, party) : ok();
  },

  [EV.BOARD_SECOND](g, party, player) {
    if (!party.board.proposal) return fail(ERR.WRONG_STATE);
    if (party.board.proposal.pid === player.pid) return fail(ERR.WRONG_STATE, 'Someone else has to agree.');
    return resolve(g, party);
  },

  [EV.BOARD_DROP](g, party) { party.board.proposal = null; return ok(); },
};

// Secret ballots. Nobody sees who wrote what until everyone has written something.
export function startVote(g, party, voteId) {
  if (party.vote || party.once.includes(`vote:${voteId}`)) return;
  party.vote = { id: voteId, cast: {}, result: null };
}

export function countVote(g, party) {
  const { vote } = party;
  if (!vote || vote.result) return;
  const voters = connected(party);
  if (voters.length === 0 || !voters.every((p) => vote.cast[p.pid])) return;
  const tally = {};
  for (const o of Object.values(vote.cast)) tally[o] = (tally[o] ?? 0) + 1;
  const top = Math.max(...Object.values(tally));
  const tied = Object.keys(tally).filter((o) => tally[o] === top);
  const breaker = Object.values(party.players).find((p) => p.townieId === g.content.votes[vote.id].tieBreaker && vote.cast[p.pid]);
  const winner = tied.includes(vote.cast[breaker?.pid]) ? vote.cast[breaker.pid] : tied[0];
  vote.result = { winner, tie: tied.length > 1 };
}

export const voteHandlers = {
  [EV.VOTE_CAST](g, party, player, { option }) {
    if (!party.vote || party.vote.result) return fail(ERR.WRONG_STATE);
    if (!g.content.votes[party.vote.id].options.some((o) => o.id === option)) return fail(ERR.WRONG_STATE);
    party.vote.cast[player.pid] = option;
    countVote(g, party);
    return ok();
  },
  [EV.VOTE_CLOSE](g, party, player) {
    if (!party.vote?.result) return fail(ERR.WRONG_STATE);
    const def = g.content.votes[party.vote.id];
    const { winner } = party.vote.result;
    party.once.push(`vote:${party.vote.id}`);
    party.vote = null;
    party.flags[`${def.id}_${winner}`] = true;
    party.flags[`${def.id}_done`] = winner;
    applyEffects(g, party, player.townieId, def.options.find((o) => o.id === winner).effects);
    applyEffects(g, party, player.townieId, def.effects);
    return ok();
  },
};
