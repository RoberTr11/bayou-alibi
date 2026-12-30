// A walkthrough of Act 3 as code, on the pattern of act2.js. Every card adds its step to STEPS.
// Every step looks before it acts, so it can pick up a party in any state.
import assert from 'node:assert/strict';
import { EV, TOWNIE_IDS } from '../../shared/protocol.js';
import { answerOffers, guide2, playAct2 } from './act2.js';
import { charm, percyHome } from './act2scenes.js';
import { here as stretchHere, wayThrough } from '../../game/river.js';

export const stretchOf = (g) => stretchHere({ content: g.engine.content }, g.party);

/** Whoever the conversation is waiting for says the first thing they can. Prefers showing something to letting it go. */
export function trial(g, pick = (t) => t.choices[0]) {
  const heard = [];
  for (let i = 0; i < 90 && !g.party.flags.trial_done; i++) {
    if (g.party.cutscene) { heard.push(g.party.cutscene.id); g.skipFilms(); continue; }
    const talk = g.party.talks.courthouse_steps;
    assert.ok(talk, `the trial stopped after ${heard.at(-1)}`);
    const view = g.view(talk.floor).talk;
    heard.push(talk.node);
    const c = pick(view, talk.floor);
    assert.ok(g.as(talk.floor, EV.TALK_CHOOSE, { index: c.i }).ok, `${talk.floor}: ${c.label}`);
  }
  assert.ok(g.party.flags.trial_done, `it never ended: ${heard.slice(-5)}`);
  return heard;
}

/** Down the river the right way, reading it off the data. tests/river.test.js does it by talking. */
export function sail(g, steer = (way) => way) {
  for (let i = 0; i < 9 && g.party.river; i++) {
    const { speed, side } = steer(wayThrough(stretchOf(g)));
    for (const action of [speed, side]) assert.ok(g.as('remy', EV.RIVER_DO, { action }).ok, action);
  }
  assert.equal(g.party.river, null);
}

const STEPS = {
  opened(g, x) {
    assert.equal(g.party.act, 3, 'it should be Friday');
    assert.ok(!x.did('episode_over'), 'nothing is over on Friday');
  },
  offers: (g, x, { offers = {} }) => answerOffers(g, x, offers), // anybody who put him off, or whom the monkey answered for
  friday(g, x) {
    x.at('trey', 'old_landing', 'sarge', 'talk'); assert.match(g.view('trey').talk.key, /:fri/, 'Sarge should have read the paper'); x.leave('trey');
    assert.ok(x.did('friday_heard'), 'the first thing to do on Friday should be done');
    x.at('trey', 'parish_jail', 'sheriff_mouton', 'talk'); assert.match(g.view('trey').talk.key, x.did('josie_called') ? /:called/ : /:friday/, 'the sheriff should know what day it is'); x.leave('trey');
  },
  claire(g, x) {
    if (!x.did('quiz_shown')) {
      x.at('trey', 'dixie_drive_in', 'claire', 'talk');
      if (x.offered('trey', "What's on the tape?")) x.say('trey', "What's on the tape?");
      x.say('trey', 'Play it for us.'); g.skipFilms();
    }
    percyHome(x);
    assert.ok(x.did('percy_home'), 'Percy should get home');
    x.need('corrected_things', () => { x.at('trey', 'dixie_drive_in', 'claire', 'talk'); x.leave('trey'); });
  },
  run(g, x) {
    if (!x.did('tolliver_ran')) {
      x.at('trey', 'town_square', 'tolliver', 'talk'); x.leave('trey');
      const bring = (flag, item, t, place, target, verb) => {
        if (x.did(flag)) return;
        const holder = () => Object.values(g.party.townies).find((y) => y.inventory.includes(item))?.id;
        if (!holder()) x.at(t, place, target, verb);
        assert.ok(holder(), `nobody can get the ${item}`);
        const h = holder(); x.go(h, 'town_square'); x.act(h, 'reviewing_stand', 'use', item);
        assert.ok(x.did(flag), `the ${item} should go by the stand`);
      };
      bring('hive_set', 'beehive', 'remy', 'magnolia_rest', 'beehives', 'take');
      charm(g, x); // the back room, if nobody has been let into it
      bring('lure_set', 'bee_lure', 'delphine', 'botanica_back', 'work_table', 'use');
      x.at('trey', 'town_square', 'pruitt', 'talk'); x.say('trey', /sac-a-lait|at the stump/, 'Go on. I\'m listening.');
      x.at('maisie', 'town_square', 'news_box', 'use'); x.say('maisie', 'Pull the string.', 'Wait for it.', 'Now!'); g.skipFilms();
    }
    x.need('running_photo');
    x.need('planks', () => x.at('remy', 'old_landing', 'pier_boards', 'look'));
    x.solve('cannot_run');
    x.go('trey', 'town_square'); // everybody walks through the Square on Friday
  },
  page(g, x) {
    x.at('trey', 'town_square', 'monument', 'look');
    if (!x.did('mark_seen')) { x.at('maisie', 'town_square', 'monument', 'use'); x.say('maisie', "The mark in IT'S.", 'Leave it for now.'); }
    if (!x.did('page_found')) { x.at('remy', 'town_square', 'monument', 'use'); x.say('remy', 'Get it out.'); g.skipFilms(); }
    x.need('minute_page');
    x.solve('date_to_beat');
  },
  register(g, x) {
    if (!x.did('register_open')) {
      const t = x.pinned('minute_page') ? 'trey' : TOWNIE_IDS.find((id) => g.party.townies[id].notes.includes('minute_page'));
      x.at(t, 'free_hope', 'hattie', 'talk');
      x.show(t, 'minute_page');
      x.say(t, "In the General's monument.", "We'll clear off the table.", 'Let her read.', 'Thank you, Reverend.', 'Pay the lady.');
    }
    x.need('free_hope_register', () => { x.at('trey', 'free_hope', 'hattie', 'talk'); x.leave('trey'); });
    x.solve('same_eight');
  },
  eye(g, x) {
    x.need('cut_garnet', () => {
      const holder = () => TOWNIE_IDS.find((t) => g.party.townies[t].inventory.includes('loupe'));
      if (!holder()) {
        charm(g, x); // the back room, if nobody has been let into it
        const ask = 'Could we borrow a magnifying glass?';
        x.at('remy', 'botanica_back', 'odalie', 'talk');
        if (!x.offered('remy', ask)) { x.leave('remy'); x.act('remy', 'odalie', 'talk'); } // she had something to say about the door
        x.say('remy', ask); x.leave('remy');
      }
      const h = holder(); assert.ok(h, 'nobody can get the loupe');
      const caller = h === 'trey' ? 'remy' : 'trey';
      x.go(h, 'parish_jail'); x.at(caller, 'parish_jail', 'payphone', 'use');
      x.act(h, 'evidence_tray', 'use', 'loupe');
    });
    x.need('bank_eyes', () => x.at('maisie', 'town_square', 'bank_photo', 'look'));
    x.solve('two_in_march');
  },
  mayor(g, x) {
    x.need('mayor_box', () => {
      x.at('trey', 'town_square', 'mayor', 'talk');
      if (!x.did('mayor_ladder')) x.say('trey', "How's your headache?", 'The night man says he held your ladder.');
      x.say('trey', 'You must have had a reason.', 'Who was she to you?', "So what's in the box?", "What's the green one?", 'What were you going to do with them?', 'You could read it to them.', "We'll be in the front.");
    });
  },
  book(g, x, { josie = 'called' }) { // 'book' stops once he has seen the route book, and never asks him to ring her
    if (x.did('josie_called')) return;
    x.need('unsigned_form', () => { x.go('maisie', 'parish_jail'); x.at('trey', 'parish_jail', 'payphone', 'use'); x.act('maisie', 'desk_drawer', 'use'); });
    x.pin('unsigned_form');
    x.need('route_book', () => { x.at('trey', 'carnival_back', 'zelda', 'talk'); x.say('trey', "You've played this town before.", 'Did anybody leave with you?'); x.show('trey', 'unsigned_form'); x.say('trey', 'You knew her.', 'Is she all right?', 'Thank you, Zelda.'); });
    x.pin('route_book');
    x.at('trey', 'parish_jail', 'sheriff_mouton', 'talk'); x.say('trey', 'We came about Josie.');
    if (!x.did('book_shown') && !x.did('form_shown')) {
      x.say('trey', 'Go ahead, Sheriff.'); x.show('trey', 'route_book'); x.say('trey', 'Somebody else did the sums. She carried her ones at the bottom.');
      if (josie === 'book') { x.say('trey', "We'll leave it there."); assert.ok(x.did('josie_book')); return; }
      x.say('trey', 'Go on, Sheriff.');
    } else if (!x.did('form_shown')) x.say('trey', 'Can we go on?');
    if (!x.did('form_shown')) {
      for (const note of ['josie_echo', 'josie_hours', 'josie_radios']) if (x.pinned(note)) { x.show('trey', note); x.say('trey', "There's more, Sheriff."); }
      assert.ok(g.as('trey', EV.TALK_PAGE, { dir: 1 }).ok);
      x.show('trey', 'unsigned_form'); x.say('trey', 'She did come to you.', 'How long before she left?', 'Wait.');
    }
    x.say('trey', 'Yes, sir.', 'Somebody has the number. You\'d have to ask her for it.');
    g.skipFilms();
    assert.ok(x.did('josie_called') && !x.did('josie_book'), 'she should have picked up');
  },
  order(g, x) { x.at('trey', 'town_square', 'exercises', 'look'); assert.ok(x.did('order_read')); },
  trial(g, x, { pick }) {
    if (!x.did('saturday')) { x.at('trey', 'town_square', 'exercises', 'use'); x.say('trey', 'Pick up the pencil.', 'Write it in. Go to Saturday.'); g.skipFilms(); }
    if (!x.did('trial_done')) { if (!g.party.talks.courthouse_steps) x.act('trey', 'microphone', 'use'); trial(g, pick); }
    assert.ok(x.did('trial_done'), 'he should walk');
  },
  river(g, x) {
    if (x.did('river_run')) return;
    if (!g.party.river) { x.act('trey', 'bo_fontaine', 'talk'); x.say('trey', 'Can we borrow it?', 'Go after him.'); g.skipFilms(); }
    sail(g); g.skipFilms();
    assert.ok(x.did('river_run'), 'they should come out the far end');
  },
  bar(g, x) {
    if (x.did('arrested')) return;
    if (!x.did('on_bar')) { x.act('trey', 'the_sand', 'use'); g.skipFilms(); }
    x.act('trey', x.did('pruitt_sat') ? 'pruitt_sitting' : 'pruitt', 'talk');
    if (!x.did('pruitt_sat')) x.say('trey', "You weren't there, Lyle.");
    x.say('trey', 'Go ahead, Lyle.'); g.skipFilms();
    assert.ok(x.did('arrested'), 'he should be in the back of the cruiser');
  },
  dusk(g, x) {
    if (x.did('episode_over')) return;
    if (!x.did('dusk_begun')) { x.act('trey', 'the_tug', 'use'); g.skipFilms(); }
    if (!x.did('parade_done')) { x.act('trey', 'sheriff_mouton', 'talk'); g.skipFilms(); }
    if (!x.did('names_read')) { x.act('trey', 'mayor', 'talk'); g.skipFilms(); }
    x.act('trey', 'claire', 'talk');
    if (x.offered('trey', "We're sorry about your brother.")) x.say('trey', "We're sorry about your brother."); // nobody went to see her on Friday
    x.say('trey', "It's his. It ought to go home with you."); g.skipFilms();
    assert.ok(x.did('episode_over'), 'they should be back at the Drive-In');
  },
};

/** What has to be true after each step, whoever did it. */
const LEAVES = {
  claire: ['quiz_shown', 'percy_home'], run: ['tolliver_ran'], page: ['mark_seen', 'page_found'], register: ['register_open'], eye: ['stone_seen'], mayor: ['mayor_told'], book: ['form_found', 'book_given', 'book_shown'],
  trial: ['saturday', 'trial_begun', 'said_boat', 'said_pier', 'letters_done', 'said_why', 'said_behind', 'trial_done'], river: ['aboard', 'river_last', 'river_paint', 'river_run'], bar: ['on_bar', 'pruitt_sat', 'week_said', 'arrested'],
  dusk: ['dusk_begun', 'cart_key', 'parade_done', 'page_called', 'names_read', 'box_given', 'percy_gone', 'josie_end', 'card_end', 'land_end', 'episode_over'],
};
export const FRIDAY = Object.keys(STEPS).slice(0, Object.keys(STEPS).indexOf('order') + 1);
/** Plays from wherever the party is now, Acts 1 and 2 included. `until` stops once that step is done, and `skip` leaves some
 * out. Once somebody has signed, Friday is shut, and so are its steps. Other options go to the steps, and to playAct2. */
export function playAct3(g, { until, skip = [], ...o } = {}) {
  if (g.party.act < 3) playAct2(g, o);
  const x = guide2(g);
  g.skipFilms();
  if (!x.did('saturday') || x.did('trial_done')) x.leaveTalks(); // nobody leaves the trial in the middle
  for (const [id, step] of Object.entries(STEPS)) {
    if (!skip.includes(id) && !(FRIDAY.includes(id) && x.did('saturday'))) {
      step(g, x, o);
      for (const f of LEAVES[id] ?? []) assert.ok(x.did(f), `${id} should leave ${f}`);
    }
    if (id === until) return x;
  }
  return x;
}
