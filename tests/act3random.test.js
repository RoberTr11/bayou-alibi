// E3.14 Act 3 after any amount of wrecking, from any click: whatever a party does to it, they still get to the last card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playAct2 } from './helpers/act2.js';
import { playAct3 } from './helpers/act3.js';
import { atTheEnd, everybody, fridayMorning, keptSecret, result, verdict } from './helpers/ends.js';
import { abandon, monkey, mulberry } from './helpers/monkey.js';
import { EV, OFFER_CHOICES, TOWNIE_IDS } from '../shared/protocol.js';

/** All of Friday that is still open, then Saturday. A party that rushed here has the whole of Act 2 to do as well. */
function play(g, options) {
  if (!g.party.flags.saturday) playAct2(g, options);
  playAct3(g, options);
}

const JOBS = { port: 'wheel', starboard: 'wheel', slow: 'wheel', full: 'wheel', light_port: 'light', light_starboard: 'light', hail: 'radio' };
const SIGN = 'Write it in. Go to Saturday.';

/** What the party is in the middle of: conversations, films, things being held, the river, and the loupe on its way to the jail. */
function scenes({ party }) {
  const out = [...Object.values(party.talks).map((t) => t.id), ...Object.values(party.townies).map((t) => t.hold)];
  if (party.cutscene) out.push(party.cutscene.id);
  if (party.river) out.push('river');
  if (party.flags.dusk_begun && !party.flags.episode_over) out.push('dusk');
  if (Object.values(party.townies).some((t) => t.inventory.includes('loupe')) && !party.flags.stone_seen) out.push('loupe');
  return out.filter(Boolean);
}

test('no amount of random clicking can lock Act 3, change how the trial came out, or give it away, from any click', () => {
  const RUNS = 72;
  const start = (seed) => fridayMorning(1 + (seed % 4), seed % 6 === 0 ? 'rushed' : 'full');
  const lengths = {};
  const lengthOf = (seed) => (lengths[seed % 12] ??= abandon(start(seed), Infinity, { offers: everybody('confess') }, play));
  const midway = new Set(); // scenes the monkey was dropped into
  const alone = new Set(); // what the monkey then did by itself
  const hands = new Set(); // the stations it had its hands on
  // The first RUNS always happen, spread over the whole act. If a scene is still missing, more follow, and each of them walks
  // away in the middle of a missing one. If the monkey has not done something by itself yet, they go on, in the gaps between.
  const SCENES = ['claire', 'ghost_tape', 'driver', 'last_frame', 'inscription', 'hattie', 'loupe', 'mayor', 'route_book', 'trial', 'letters', 'river', 'pruitt', 'claire_dusk', 'dusk'];
  const FLAGS = ['quiz_shown', 'percy_home', 'saturday', 'trial_done', 'river_run', 'arrested', 'names_read', 'episode_over'];
  const missing = () => [...SCENES.filter((s) => !midway.has(s)), ...FLAGS.filter((f) => !alone.has(f)), ...['wheel', 'light', 'radio'].filter((h) => !hands.has(h))];
  for (let seed = 1; seed <= RUNS || (missing().length && seed <= RUNS * 6); seed++) {
    const rand = mulberry(seed);
    const offers = Object.fromEntries(TOWNIE_IDS.map((t) => [t, OFFER_CHOICES[Math.floor(rand() * 4)]]));
    const g = start(seed);
    const aim = seed > RUNS ? SCENES.find((s) => !midway.has(s)) : null;
    const lap = Math.floor((seed - 1) / RUNS);
    const clicks = Math.floor((lengthOf(seed) * (seed - lap * RUNS - lap / 6)) / RUNS);
    const stay = seed % 3 !== 0; // these have not finished with Friday. The others sign whatever is put in front of them
    let settled = null; // how the trial came out
    let earned = null; // and how it should have
    const since = {};
    const mark = (from) => {
      if (!g.party.flags.trial_begun) return;
      for (const token of Object.values(g.tokens)) since[token] ??= from ?? (g.inbox[token] ?? []).length;
      if (g.party.flags.trial_done) { settled ??= result(g.party); earned ??= verdict(g.party); assert.equal(result(g.party), settled, 'the trial is over'); }
    };
    const more = (v, go, pick) => (v.river ? Array(12).fill(() => { const action = pick(Object.keys(JOBS)); if (go(EV.RIVER_DO, { action }).ok) hands.add(JOBS[action]); }) : []);
    const look = () => {
      mark();
      const { cutscene, queue } = g.party;
      const films = [cutscene?.id, ...queue.map((q) => q.scriptId)].filter(Boolean);
      assert.equal(new Set(films).size, films.length, `the same film is waiting twice: ${films}`);
    };
    try {
      abandon(g, aim ? () => scenes(g).includes(aim) : clicks, { offers }, play);
      mark(0);
      const before = new Set(Object.keys(g.party.flags));
      scenes(g).forEach((s) => midway.add(s));
      monkey(g, rand, 400, { more, look, not: (c) => stay && c.label === SIGN });
      Object.keys(g.party.flags).filter((f) => !before.has(f)).forEach((f) => alone.add(f));
      mark();
      if (!g.party.flags.saturday) playAct2(g, { offers });
      playAct3(g, { offers, until: 'trial' });
      mark();
      playAct3(g, { offers });
      mark();
      atTheEnd(g, earned);
      for (const token of Object.values(g.tokens)) keptSecret(g, token, since[token]);
    } catch (e) { e.message = `seed ${seed}, walking away ${aim ? `from ${aim}` : `after ${clicks} clicks`}: ${e.message}`; throw e; }
  }
  assert.deepEqual(missing(), [], 'the monkey must be let loose in the middle of every scene, and do these by itself');
});
