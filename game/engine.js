// The game engine: one function in, filtered views out. Runs on the server (server/net.js) and in
// a plain browser page (the solo demo). It never touches sockets, files, timers or the DOM itself:
// the host passes those in as `io`.
import { EV, ERR } from '../shared/protocol.js';
import { validatePayload } from '../shared/validate.js';
import { fail, ok, connected, takeTownie, setConnected, townieOf, controllerOf } from './state.js';
import { applyEffects } from './effects.js';
import { worldHandlers, gather } from './world.js';
import { talkHandlers, start as startTalk, tidyTalks } from './talk.js';
import { boardHandlers, voteHandlers, startVote, countVote } from './board.js';
import { scriptHandlers, startScript, settleCutscene, beatFor, audience } from './script.js';
import { offerHandlers } from './offers.js';
import { riverHandlers, startRiver, settleRiver, changedStation } from './river.js';
import { viewFor, currentObjective } from './view.js';
import { applyDebugJump } from './debug.js';

const partyHandlers = {
  [EV.PARTY_START](g, party, player) {
    if (player.pid !== party.hostPid) return fail(ERR.NOT_HOST, 'Only the host can start.');
    if (party.status !== 'LOBBY') return fail(ERR.WRONG_STATE);
    party.status = 'PLAYING';
    applyEffects(g, party, player.townieId, g.content.game.startEffects);
    return ok();
  },
  [EV.TOWNIE_TAKE](g, party, player, { townieId }) {
    const moved = player.townieId !== townieId;
    const res = takeTownie(party, player, townieId);
    if (res.ok && moved) changedStation(party);
    return res;
  },
  [EV.TOWNIE_FOLLOW](g, party, player, { townieId, follow }) {
    const t = party.townies[townieId];
    if (controllerOf(party, townieId)?.connected) return fail(ERR.WRONG_STATE);
    if (follow && t.locationId !== townieOf(party, player).locationId) return fail(ERR.NOT_HERE);
    t.follow = follow ? player.pid : 'stay';
    if (follow) t.hold = null;
    return ok();
  },
  [EV.HINT_ASK](g, party) {
    const o = currentObjective(g, party);
    if (o) party.hints[o.id] = true;
    return ok();
  },
  [EV.CHAT_SAY](g, party, player, { text, radio }) {
    const line = { who: player.townieId, name: player.name, text, radio };
    if (radio) g.toParty(party, EV.CHAT, line);
    else g.toLocation(party, townieOf(party, player).locationId, EV.CHAT, line);
    return ok();
  },
  [EV.EMOTE_PLAY](g, party, player, { emote }) {
    g.toLocation(party, townieOf(party, player).locationId, EV.EMOTE, { who: player.townieId, emote });
    return ok();
  },
  [EV.PING_PLACE](g, party, player, { x, y }) {
    g.toLocation(party, townieOf(party, player).locationId, EV.PING, { who: player.townieId, x, y });
    return ok();
  },
  [EV.DEBUG_JUMP]: (g, party, player, payload) => {
    if (!g.debug) return fail(ERR.WRONG_STATE);
    return applyDebugJump(g, party, payload);
  },
};

const HANDLERS = { ...partyHandlers, ...worldHandlers, ...talkHandlers, ...boardHandlers, ...voteHandlers, ...scriptHandlers, ...offerHandlers, ...riverHandlers };
const LOBBY_OK = new Set([EV.PARTY_START, EV.TOWNIE_TAKE, EV.DEBUG_JUMP]);
// While a film plays for you, the world waits. These still work.
const FILM_OK = new Set([EV.SCRIPT_DONE, EV.SCRIPT_SKIP, EV.CHAT_SAY, EV.EMOTE_PLAY, EV.TOWNIE_TAKE]);
// On the river there is nowhere to walk to and nobody to talk to. The panel covers everything else.
const RIVER_OK = new Set([...FILM_OK, EV.RIVER_DO, EV.HINT_ASK, EV.DEBUG_JUMP]);

/**
 * io = { now(), epoch, schedule(partyCode, key, ms, fn), cancel(partyCode, key), send(token, event, payload), changed(party) }
 */
export function createEngine(content, io) {
  const g = {
    content,
    debug: io.debug,
    epoch: io.epoch,
    now: io.now,
    talk: { start: (party, who, id) => startTalk(g, party, who, id) },
    script: { start: (party, id, who) => startScript(g, party, id, who) },
    vote: { start: (party, id) => startVote(g, party, id) },
    river: { start: (party, who) => startRiver(g, party, who) },
    schedule: (party, key, ms, fn) => io.schedule(party.code, key, ms, () => { fn(); flush(party); }),
    cancel: (party, key) => io.cancel(party.code, key),
    toPlayer: (token, event, payload) => io.send(token, event, payload),
    toParty: (party, event, payload) => connected(party).forEach((p) => io.send(p.token, event, payload)),
    toLocation: (party, loc, event, payload) => connected(party)
      .filter((p) => p.townieId && party.townies[p.townieId].locationId === loc).forEach((p) => io.send(p.token, event, payload)),
    toTownie(party, townieId, event, payload) {
      const c = controllerOf(party, townieId);
      const token = c?.connected ? c.token : connected(party).find((p) => p.pid === party.townies[townieId].follow)?.token ?? connected(party)[0]?.token;
      if (token) io.send(token, event, payload);
    },
  };

  function flush(party) {
    gather(g, party);
    tidyTalks(g, party);
    countVote(g, party);
    settleCutscene(g, party);
    settleRiver(g, party);
    for (const p of connected(party)) io.send(p.token, EV.VIEW, viewFor(g, party, p));
    io.changed?.(party);
  }

  function handle(party, token, event, payload) {
    const player = party.players[token];
    if (!player) return fail(ERR.NOT_IN_PARTY);
    const checked = validatePayload(event, payload);
    if (!checked.ok) return checked;
    const fn = HANDLERS[event];
    if (!fn) return fail(ERR.WRONG_STATE);
    if (party.status === 'LOBBY' && !LOBBY_OK.has(event)) return fail(ERR.WRONG_STATE);
    if (!player.townieId && event !== EV.TOWNIE_TAKE) return fail(ERR.WRONG_STATE);
    if (party.cutscene && !FILM_OK.has(event) && audience(g, party).includes(player)) return fail(ERR.LOCKED);
    if (party.river && !RIVER_OK.has(event)) return fail(ERR.LOCKED, 'Not out here. Mind the river.');
    const res = fn(g, party, player, checked.value);
    if (res.ok) flush(party);
    return res;
  }

  return {
    content,
    handle,
    flush,
    view: (party, token) => viewFor(g, party, party.players[token]),
    connect(party, token) {
      setConnected(party, party.players[token], true, io.now());
      flush(party);
      if (party.cutscene && audience(g, party).includes(party.players[token])) io.send(token, EV.BEAT, beatFor(g, party, party.players[token]));
    },
    disconnect(party, token) {
      setConnected(party, party.players[token], false, io.now());
      flush(party);
    },
  };
}
