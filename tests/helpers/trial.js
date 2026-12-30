// Shared by the trial tests: a Friday with everybody in it, a Saturday, and short ways to say and show things.
import assert from 'node:assert/strict';
import { localGame, content } from './local.js';
import { guide } from './act1.js';
import { EV, TOWNIE_IDS } from '../../shared/protocol.js';
import { hydrate, serialize } from '../../game/state.js';

export const { trial: talk, letters, exercises } = content.talks;
export const HERE = 'courthouse_steps';
export const FOUND = { tolliver_ran: true, page_found: true, register_open: true };
export const node = (g) => g.party.talks[HERE]?.node;
export const floor = (g) => g.party.talks[HERE].floor;
export const labels = (g, t) => g.view(t).talk.choices.map((c) => c.label);
export const choose = (g, t, label) => { const c = g.view(t).talk.choices.find((x) => x.label === label); assert.ok(c, `${t} should be offered "${label}" at ${node(g)}`); return g.as(t, EV.TALK_CHOOSE, { index: c.i }); };
export const say = (g, t, ...all) => { for (const label of all) { assert.ok(choose(g, t, label).ok, label); g.skipFilms(); } };
export const show = (g, t, id) => g.as(t, EV.TALK_PRESENT, { id }).hit;
export const offers = (g, taken, state = 'refused') => { for (const t of TOWNIE_IDS) g.party.offers[t] = { state: taken.includes(t) ? 'taken' : state, clue: content.offers[t].clue }; };
export const won = (g) => ['won_silver', 'won_gold'].filter((f) => g.party.flags[f]);
export const SETS = Array.from({ length: 16 }, (_, i) => TOWNIE_IDS.filter((_t, j) => i & (1 << j)));

export function friday(who = TOWNIE_IDS, flags = {}) {
  const g = localGame(who);
  g.as(who[0], EV.PARTY_START); g.skipFilms();
  g.party.act = 3;
  Object.assign(g.party.flags, { hired: true, gideon_met: true, act1_cane_done: 'sarge', jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true }, flags);
  g.party.visited = Object.keys(content.locations).filter((l) => l !== HERE);
  return { g, w: guide(g) };
}
export function saturday(who, flags, { taken = [], state } = {}) {
  const { g, w } = friday(who, flags);
  offers(g, taken, state);
  w.go(who[0], 'town_square'); w.act(who[0], 'exercises', 'use');
  say(g, who[0], 'Pick up the pencil.', 'Write it in. Go to Saturday.');
  return { g, w, t: who[0] };
}
export const begin = (x) => { x.w.act(x.t, 'microphone', 'use'); say(x.g, x.t, 'You killed Percy Landry.'); return x; };
export const NOTHING = ['Who saw him there?', 'Did anybody?', 'So where were you?', "We can't show you that.", 'Go on.'];
export function restart(g) {
  Object.assign(g.party, hydrate(content, JSON.parse(JSON.stringify(serialize(g.party)))));
  for (const p of Object.values(g.party.players)) g.engine.connect(g.party, p.token);
}
