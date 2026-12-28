// Cutscenes. The server owns which beat we are on; browsers own how it looks.
import { EV, ERR, LIMITS } from '../shared/protocol.js';
import { fail, ok, connected, controllerOf } from './state.js';
import { applyEffects, pickLine } from './effects.js';

export function startScript(g, party, scriptId, who) {
  if (party.cutscene) { party.queue.push({ scriptId, who }); return; }
  party.cutscene = { id: scriptId, who, beat: 0, done: [], skips: [] };
  sendBeat(g, party);
}

// audience "party" is everyone; "townie:<id>" is only the player holding that townie.
export function audience(g, party) {
  const def = g.content.scripts[party.cutscene.id];
  const [, only] = (def.audience ?? 'party').split(':');
  if (!only) return connected(party);
  const c = controllerOf(party, only);
  if (c?.connected) return [c];
  return connected(party).filter((p) => p.pid === party.townies[only].follow || p.pid === party.hostPid).slice(0, 1);
}

const forTownie = (g, cmd, townieId, party) => {
  const out = { ...cmd };
  if (cmd.op === 'taps') out.at = g.content.game.taps[cmd.pattern];
  if (cmd.text) out.text = pickLine(cmd.text, townieId);
  if (cmd.byFlag) out.text = pickLine(cmd.options[party.flags[cmd.byFlag]] ?? cmd.text ?? '', townieId);
  delete out.options;
  delete out.byFlag;
  return out;
};

export function beatFor(g, party, player) {
  const cs = party.cutscene;
  const def = g.content.scripts[cs.id];
  return {
    scriptId: cs.id, beat: cs.beat, of: def.beats.length,
    cmds: def.beats[cs.beat].cmds.map((c) => forTownie(g, c, player.townieId, party)),
  };
}

function sendBeat(g, party) {
  Object.assign(party.cutscene, { done: [], skips: [] });
  for (const p of audience(g, party)) g.toPlayer(p.token, EV.BEAT, beatFor(g, party, p));
  const { id, beat } = party.cutscene;
  g.schedule(party, 'beat', LIMITS.BEAT_TIMEOUT_MS, () => {
    if (party.cutscene?.id === id && party.cutscene.beat === beat) next(g, party);
  });
}

function finishBeat(g, party) {
  const cs = party.cutscene;
  applyEffects(g, party, cs.who, g.content.scripts[cs.id].beats[cs.beat].onComplete);
}

function next(g, party) {
  finishBeat(g, party);
  party.cutscene.beat += 1;
  if (party.cutscene.beat < g.content.scripts[party.cutscene.id].beats.length) sendBeat(g, party);
  else end(g, party);
}

function end(g, party) {
  g.cancel(party, 'beat');
  party.cutscene = null;
  const queued = party.queue.shift();
  if (queued) startScript(g, party, queued.scriptId, queued.who);
}

function skipAll(g, party) {
  const { id } = party.cutscene;
  while (party.cutscene?.id === id && party.cutscene.beat < g.content.scripts[id].beats.length) {
    finishBeat(g, party);
    party.cutscene.beat += 1;
    // "keep" marks a beat that matters too much to skip past, such as a private letter.
    if (g.content.scripts[id].beats[party.cutscene.beat]?.keep) { sendBeat(g, party); return; }
  }
  end(g, party);
}

// Called after every change and every disconnect, so an absent player never holds up the film.
export function settleCutscene(g, party) {
  if (!party.cutscene) return;
  const pids = audience(g, party).map((p) => p.pid);
  if (pids.length === 0) return;
  const { done, skips } = party.cutscene;
  if (skips.filter((p) => pids.includes(p)).length > pids.length / 2) skipAll(g, party);
  else if (pids.every((p) => done.includes(p))) next(g, party);
}

export const scriptHandlers = {
  [EV.SCRIPT_DONE](g, party, player, { scriptId, beat }) {
    const cs = party.cutscene;
    if (!cs || cs.id !== scriptId || cs.beat !== beat) return ok(); // a late answer to an old beat
    if (!cs.done.includes(player.pid)) cs.done.push(player.pid);
    settleCutscene(g, party);
    return ok();
  },
  [EV.SCRIPT_SKIP](g, party, player) {
    const cs = party.cutscene;
    if (!cs) return ok();
    if (!audience(g, party).includes(player)) return fail(ERR.WRONG_STATE);
    // On a "keep" beat a skip only means "I have finished reading".
    const list = g.content.scripts[cs.id].beats[cs.beat].keep ? cs.done : cs.skips;
    if (!list.includes(player.pid)) list.push(player.pid);
    settleCutscene(g, party);
    return ok();
  },
};
