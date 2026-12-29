// A walkthrough of Act 3 as code, on the pattern of act2.js. Every card adds its step to STEPS.
// Every step looks before it acts, so it can pick up a party in any state.
import assert from 'node:assert/strict';
import { guide2, playAct2 } from './act2.js';

const STEPS = {
  opened(g, x) {
    assert.equal(g.party.act, 3, 'it should be Friday');
    assert.ok(!x.did('episode_over'), 'nothing is over on Friday');
  },
  friday(g, x) {
    x.at('trey', 'old_landing', 'sarge', 'talk'); assert.match(g.view('trey').talk.key, /:fri/, 'Sarge should have read the paper'); x.leave('trey');
    assert.ok(x.did('friday_heard'), 'the first thing to do on Friday should be done');
    x.at('trey', 'parish_jail', 'sheriff_mouton', 'talk'); assert.match(g.view('trey').talk.key, /:friday/, 'the sheriff should know what day it is'); x.leave('trey');
  },
  claire(g, x) {
    if (!x.did('quiz_shown')) {
      x.at('trey', 'dixie_drive_in', 'claire', 'talk');
      if (x.offered('trey', "What's on the tape?")) x.say('trey', "What's on the tape?");
      x.say('trey', 'Play it for us.'); g.skipFilms();
    }
    if (!x.did('percy_home')) { x.at('delphine', 'dixie_drive_in', 'green_ghost', 'talk'); x.talkOut('delphine'); }
    assert.ok(x.did('percy_home'), 'Percy should get home');
    x.need('corrected_things', () => { x.at('trey', 'dixie_drive_in', 'claire', 'talk'); x.leave('trey'); });
  },
};

/** Plays from wherever the party is now, Acts 1 and 2 included. `until` stops once that step is done. Other options go to playAct2. */
export function playAct3(g, { until, ...act2 } = {}) {
  if (g.party.act < 3) playAct2(g, act2);
  const x = guide2(g);
  g.skipFilms();
  x.leaveTalks();
  for (const [id, step] of Object.entries(STEPS)) { step(g, x, act2); if (id === until) return x; }
  return x;
}
