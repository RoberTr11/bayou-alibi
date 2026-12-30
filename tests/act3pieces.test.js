// E3.14 Take out any key piece of Act 3, and the walkthrough notices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from './helpers/local.js';
import { playAct3 } from './helpers/act3.js';
import { atTheEnd, fridayMorning } from './helpers/ends.js';
import { without } from './helpers/monkey.js';
import { EV } from '../shared/protocol.js';

const RUSH = { skip: ['run', 'page', 'register', 'mayor', 'book'] };
const SOME = { skip: ['register'], josie: 'book' };
// Films that everybody should sit through on each road, and that nothing afterwards would miss.
const FILMS = new Map([
  [undefined, ['quiz_show', 'saturday_open', 'trial_tapes', 'trial_names', 'river_end', 'front_seat']],
  [SOME, ['black_book', 'bank_waits', 'papers_to_grade', 'church_at_ten']],
  [RUSH, ['bank_door', 'wrong_box', 'homework']],
]);
function road(options, useContent) {
  const g = fridayMorning(4, 'full', useContent);
  playAct3(g, options);
  atTheEnd(g);
  for (const token of Object.values(g.tokens)) {
    const sent = new Set(g.got(token, EV.BEAT).map((b) => b.scriptId));
    for (const film of FILMS.get(options)) assert.ok(sent.has(film), `nobody was shown ${film}`);
  }
}

test('take out any key piece of Act 3, and the walkthrough notices', () => {
  for (const options of FILMS.keys()) road(options); // with nothing taken out, all three get there
  const clues = Object.keys(content.clues).filter((id) => content.clues[id].act === 3);
  const all = (key, ids) => ids.map((id) => [key, id]);
  const pieces = [
    ...all('clue', clues), ...all('item', ['beehive', 'bee_lure', 'loupe']), ...all('hold', ['driver', 'sheriff_phone']), ['op', 'startRiver'],
    ...all('flag', ['friday_heard', 'quiz_shown', 'percy_home', 'hive_set', 'lure_set', 'tolliver_ran', 'mark_seen', 'page_found', 'register_open', 'stone_seen', 'mayor_told', 'form_found', 'book_given', 'book_shown', 'josie_called']),
    ...all('flag', ['order_read', 'saturday', 'trial_begun', 'said_boat', 'said_pier', 'letters_done', 'said_why', 'said_behind', 'won_silver', 'won_gold', 'trial_done', 'aboard', 'river_run', 'on_bar', 'pruitt_sat', 'week_said', 'arrested']),
    ...all('flag', ['dusk_begun', 'cart_key', 'parade_done', 'page_called', 'names_read', 'box_given', 'percy_gone', 'josie_end', 'card_end', 'land_end', 'episode_over']),
    ...all('script', [...FILMS.get(undefined), 'make_him_run', 'minute_page', 'tulsa', 'he_walks', 'all_aboard', 'step_off', 'pruitt_tells', 'bank_wades', 'walk_back', 'slow_parade', 'page_one', 'the_names', 'shoebox', 'his_name', 'the_question', 'other_side', 'sealed', 'epilogue']),
    ['flag', 'josie_book', SOME], ...all('script', FILMS.get(SOME)).map((p) => [...p, SOME]), ...all('script', FILMS.get(RUSH)).map((p) => [...p, RUSH]),
  ];
  for (const [key, id, options] of pieces) assert.throws(() => road(options, without(key, id)), key === 'clue' ? new RegExp(id) : assert.AssertionError, `nobody missed ${key} ${id}`);
});
