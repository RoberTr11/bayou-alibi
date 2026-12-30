// The river: one tug, four stations, and nobody who can see enough. Percy asks the bow a question: an even answer is port
// and an odd one is starboard. The light and the radio say how fast. It cannot be failed; it can only cost paint.
import { ERR, EV, LIMITS } from '../shared/protocol.js';
import { fail, ok, connected } from './state.js';
import { applyEffects, condContext } from './effects.js';
import { evaluate } from '../shared/conditions.js';

export const PAINT = 10;
export const COST = Object.freeze({ side: 2, speed: 1, drift: 2 });
export const STATION = Object.freeze({ remy: 'wheel', delphine: 'bow', maisie: 'light', trey: 'radio' });
const JOB = { port: 'wheel', starboard: 'wheel', slow: 'wheel', full: 'wheel', light_port: 'light', light_starboard: 'light', hail: 'radio' };

const fresh = () => ({ light: null, hailed: false, until: null });

/** A stretch with its changes laid over it: each one that holds replaces the parts it names, whole. */
export const laid = (s, holds) => (s.changes ?? []).filter((c) => holds(c.if)).reduce((out, c) => ({ ...out, ...c }), s);

// This party's own version of the stretch they are in. Out here a note counts, whoever is carrying it.
export function here(g, party) {
  const ctx = condContext(party, party.river.who);
  ctx.notes = Object.values(party.townies).flatMap((t) => t.notes);
  return laid(g.content.river.stretches[party.river.stretch], (cond) => evaluate(cond, ctx));
}

/** The one right way through a stretch. Somebody on the radio decides the speed; if nobody is, a snag on the clear side does. */
export function wayThrough(s) {
  const side = s.bow.answer % 2 === 0 ? 'port' : 'starboard';
  return { side, speed: s.radio.speed ?? (s.light[side].snag ? 'slow' : 'full') };
}

export function startRiver(g, party, who) {
  if (party.river) return;
  party.talks = {};
  party.river = { stretch: 0, paint: PAINT, throttle: 'slow', log: [], who, ...fresh() };
}

// The next stretch, or the end of the river. `why` is a line from the stretch: clean, side, speed or drift.
function pass(g, party, why, cost) {
  const r = party.river;
  const s = here(g, party);
  const left = Math.max(0, r.paint - Math.min(cost, s.most ?? cost)); // help never makes a mistake free, only smaller
  r.log.push({ stretch: r.stretch, text: s.lines[why], cost: r.paint - left });
  // The panel closes on the last stretch, so the film after it says how that one went.
  party.flags.river_last = s.lines === g.content.river.stretches[r.stretch].lines ? why : `helped_${why}`;
  Object.assign(r, { paint: left, stretch: r.stretch + 1, ...fresh() });
  if (r.stretch < g.content.river.stretches.length) return;
  g.cancel(party, 'river');
  party.river = null;
  party.flags.river_paint = g.content.river.grades.find((x) => left >= x.atLeast).id;
  applyEffects(g, party, r.who, g.content.river.onComplete);
}

/** Runs in every flush. The current only pulls while somebody is aboard and no film is on; after either, it starts again. */
export function settleRiver(g, party) {
  const r = party.river;
  if (!r) return;
  if (party.cutscene || connected(party).length === 0) {
    if (r.until !== null) { r.until = null; g.cancel(party, 'river'); }
    return;
  }
  if (r.until !== null) return;
  const at = r.stretch;
  r.until = g.now() + LIMITS.RIVER_DRIFT_MS;
  g.schedule(party, 'river', LIMITS.RIVER_DRIFT_MS, () => {
    if (party.river === r && r.stretch === at && r.until !== null) pass(g, party, 'drift', COST.drift);
  });
}

/** Changing stations gives everybody the whole wait again, so one player has time to go round all four. */
export function changedStation(party) { if (party.river) party.river.until = null; }

/** What one station can see. No answer, no side and no speed is ever in here, only what that townie would notice. */
export function riverView(g, party, player) {
  const r = party.river;
  if (!r) return null;
  const s = here(g, party);
  const station = STATION[player.townieId];
  const own = {
    wheel: () => ({ throttle: r.throttle }),
    bow: () => ({ text: s.bow.text, question: s.bow.question }),
    light: () => ({ light: r.light, seen: r.light && s.light[r.light].text }),
    radio: () => ({ call: s.radio.call, reply: r.hailed ? s.radio.reply : null }),
  };
  return { station, stretch: r.stretch, of: g.content.river.stretches.length, paint: r.paint, max: PAINT, until: r.until, log: r.log, ...own[station]() };
}

export const riverHandlers = {
  [EV.RIVER_DO](g, party, player, { action }) {
    const r = party.river;
    if (!r) return fail(ERR.WRONG_STATE);
    if (STATION[player.townieId] !== JOB[action]) return fail(ERR.WRONG_STATE, 'Somebody else has that job.');
    if (action === 'hail') r.hailed = true;
    else if (JOB[action] === 'light') r.light = action.slice('light_'.length);
    else if (action === 'slow' || action === 'full') r.throttle = action;
    else {
      const way = wayThrough(here(g, party));
      const wrongSide = action !== way.side;
      const wrongSpeed = r.throttle !== way.speed;
      pass(g, party, wrongSide ? 'side' : wrongSpeed ? 'speed' : 'clean', (wrongSide ? COST.side : 0) + (wrongSpeed ? COST.speed : 0));
    }
    return ok();
  },
};

/** A save from an older river still has to come out at the far end. */
export function mendRiver(content, river) {
  if (!river || !Number.isInteger(river.stretch) || !Number.isInteger(river.paint)) return null;
  return { ...river, stretch: Math.min(Math.max(0, river.stretch), content.river.stretches.length - 1), until: null };
}
