// Shared by the Act 3 tests: Friday mornings to start from, the shortest way through the whole story, and what has to be
// true at the end of it, however anybody got there.
import assert from 'node:assert/strict';
import { localGame } from './local.js';
import { playAct1 } from './act1.js';
import { ballot, guide2, playAct2 } from './act2.js';
import { FRIDAY, playAct3 } from './act3.js';
import { restore, wednesday } from './monkey.js';
import { EV, TOWNIE_IDS } from '../../shared/protocol.js';
import { serialize } from '../../game/state.js';

/** From the title to Friday's paper, with nothing done that does not have to be. Nobody answers Tolliver. */
export function rush(g) {
  playAct1(g);
  const x = guide2(g);
  x.hear('heard_wendell');
  x.at('trey', 'police_jury', 'wendell', 'talk'); x.say('trey', 'We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.'); g.skipFilms();
  x.at('trey', 'police_jury', 'microphone', 'use'); x.say('trey', 'B.J. Tolliver killed Percy Landry.', "Here's what we've got.", "He did it. That's what we've got.", "We don't know how."); g.skipFilms();
  ballot(g, 'pruitt');
  return x;
}
/** From the title to the last card, straight there. */
export function dash(g) { rush(g); return playAct3(g, { skip: FRIDAY }); }

const saves = {};
export const everybody = (choice) => Object.fromEntries(TOWNIE_IDS.map((t) => [t, choice]));
/** Friday morning, with Tolliver still waiting for four answers. `full` has found all of Act 2; `rushed` has found none of it,
 * and still can. Each is played once for each party size. */
export function fridayMorning(n, kind = 'full', useContent) {
  const who = TOWNIE_IDS.slice(0, n);
  if (!saves[kind + n]) {
    const g = kind === 'full' ? wednesday(n) : localGame(who);
    if (kind === 'full') playAct2(g, { offers: everybody('wait') }); else rush(g);
    g.skipFilms();
    saves[kind + n] = serialize(g.party);
  }
  return restore(localGame(who, useContent), saves[kind + n]);
}

/** What the trial should come to, worked out here from what they did and not read out of he_walks.json. */
export function verdict({ flags, offers }) {
  if (!flags.tolliver_ran || !flags.page_found) return 'none';
  const quiet = TOWNIE_IDS.some((t) => offers[t]?.state === 'taken');
  return flags.register_open && flags.josie_called && !quiet ? 'gold' : 'silver';
}
export const result = ({ flags }) => (flags.won_gold ? 'gold' : flags.won_silver ? 'silver' : 'none');
export const josie = ({ flags }) => { assert.ok(!(flags.josie_called && flags.josie_book), 'he read about her, or he rang her'); return flags.josie_called ? 'called' : flags.josie_book ? 'book' : 'neither'; };

/** The end of the story: nothing left open, nobody left behind, and the result is the one they had earned by the trial. Somebody
 * who kept quiet can still own up at the board afterwards, so a test that lets them has to say what `earned` was. */
export function atTheEnd(g, earned = verdict(g.party)) {
  const { party } = g;
  assert.ok(party.flags.episode_over, 'it should be over');
  assert.deepEqual([party.cutscene, party.queue, party.talks, party.river], [null, [], {}, null], 'nothing should be left open');
  for (const t of TOWNIE_IDS) {
    assert.equal(party.townies[t].locationId, 'dixie_drive_in', `${t} was left behind`);
    assert.ok(!party.townies[t].inventory.includes('percy_cards'), 'the box went home with Claire');
  }
  assert.equal(result(party), earned, 'what the trial came to');
  assert.equal(Boolean(party.flags.won_silver), result(party) !== 'none', 'gold is silver as well');
  for (const p of Object.values(party.players)) if (p.connected) assert.equal(g.engine.view(party, p.token).ending.title, 'The End');
  assert.equal(g.engine.view(party, Object.values(party.players).find((p) => p.connected).token).objective.id, 'home');
}

const ENDINGS = (g) => g.engine.content.game.ending.map((e) => e.text);
const mine = ({ content }, r) => content.game.ending.find((e) => (r === 'gold' ? e.if?.flag === 'won_gold' : r === 'silver' ? e.if?.flag === 'won_silver' : !e.if)).text;
/** Reads everything this browser was sent from `since` on, views and films and all. Nothing in it may say how the trial came out. */
export function keptSecret(g, token, since = 0) {
  for (const { event, payload } of (g.inbox[token] ?? []).slice(since)) {
    const text = JSON.stringify(payload);
    assert.doesNotMatch(text, /won_|byFlag|onComplete|(josie|card|land|roof|desk|lot|ticket)_end|"flags"|\b(gold|silver|bronze)_/i, event);
    if (event === EV.VIEW) for (const e of ENDINGS(g)) if (text.includes(JSON.stringify(e).slice(1, -1))) assert.ok(payload.ending && e === mine(g.engine, result(g.party)), 'only their own ending, and only at the end');
  }
}
