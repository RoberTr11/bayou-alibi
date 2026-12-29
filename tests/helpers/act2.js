// A walkthrough of Act 2 as code: every place, every note, every card, then the Police Jury and the ballot.
// If this stops working, something in Act 2 stopped being findable. Every step looks before it acts, so it can
// pick up a party in any state.
import assert from 'node:assert/strict';
import { EV, ERR, TOWNIE_IDS } from '../../shared/protocol.js';
import { canPin, stateOf } from '../../game/offers.js';
import { guide, playAct1 } from './act1.js';

const PARENT = {
  clinic_records: 'clinic', magnolia_library: 'magnolia_rest', police_jury: 'plant_row', village_porch: 'indian_village', carnival_back: 'carnival_lot',
  botanica_back: 'botanica', delta_lady_saloon: 'old_landing', delta_lady_deck: 'delta_lady_saloon', pilothouse: 'delta_lady_deck',
};
const WITNESS = { heard_ma: ['ma', 'delta_lady_saloon', 'ma'], heard_tad: ['tad', 'town_square', 'tad'], heard_doc: ['doc', 'clinic', 'doc_boudreaux'], heard_wendell: ['wendell', 'police_jury', 'wendell'] };
/** Told once, in Act 1, by people who will not tell it again. A party can reach Act 2 without these. Nothing else may be lost. */
export const ACT1_ONLY = ['rope_burn', 'pedestal_call', 'chisel_man'];
/** Notes that cannot be found without showing somebody an earlier one. */
const NEEDS = { salve_tins: 'rope_burn' };

export function guide2(g) {
  const w = guide(g);
  const { party, engine: { content } } = g;
  const did = (f) => Boolean(party.flags[f]);
  const pinned = (c) => party.board.pins.some((p) => p.id === c);
  const holders = (c) => TOWNIE_IDS.filter((t) => party.townies[t].notes.includes(c));
  const usable = (c) => pinned(c) || holders(c).some((t) => canPin(party, t, c));
  const withheld = (c) => !usable(c) && holders(c).length > 0;
  const lost = (c) => ACT1_ONLY.includes(NEEDS[c] ?? c) && !pinned(NEEDS[c] ?? c) && !holders(NEEDS[c] ?? c).length;
  const seat = (t) => { if (!Object.values(party.players).some((p) => p.townieId === t && p.connected)) g.as(t, EV.EMOTE_PLAY, { emote: 'wave' }); };
  const offered = (t, label) => g.view(t).talk?.choices.find((c) => (label instanceof RegExp ? label.test(c.label) : c.label === label));
  const x = { ...w, party, did, pinned, usable, withheld, lost, offered, seat };

  x.go = (t, place) => {
    seat(t);
    if (party.townies[t].locationId === place) return;
    if (!party.visited.includes(place)) { x.go(t, PARENT[place] ?? 'town_square'); w.exit(t, `to_${place}`); } else w.go(t, place);
    assert.equal(party.townies[t].locationId, place, `${t} cannot get to ${place}`);
  };
  x.at = (t, place, target, verb) => { x.go(t, place); w.act(t, target, verb); };
  x.say = (t, ...labels) => {
    for (const label of labels) {
      const c = offered(t, label);
      assert.ok(c, `${t} should be offered "${label}"`);
      assert.ok(g.as(t, EV.TALK_CHOOSE, { index: c.i }).ok, `${t} cannot say "${label}"`);
    }
  };
  x.leave = (t) => { if (g.view(t).talk) assert.ok(g.as(t, EV.TALK_LEAVE).ok, `${t} cannot leave`); };
  x.show = (t, id) => { assert.equal(g.as(t, EV.TALK_PRESENT, { id }).hit, true, `${t} shows ${id}`); };
  x.hear = (clue, t = 'trey') => {
    const [talk, place, who] = WITNESS[clue];
    x.at(t, place, who, 'talk');
    x.say(t, g.view(t).talk.choices[0].label);
    const page = content.talks[talk].nodes.supper.statements.findIndex((s) => s.press.effects?.some((e) => e.clue === clue));
    assert.ok(page >= 0, `nobody can learn ${clue}`);
    while (g.view(t).talk.testimony.page !== page) assert.ok(g.as(t, EV.TALK_PAGE, { dir: 1 }).ok);
    assert.ok(g.as(t, EV.TALK_PRESS).ok);
    x.leave(t);
  };
  /** Find a note if nobody has one to pin. The only excuses are Act 1, and Tolliver. */
  x.need = (clue, find) => {
    if (usable(clue) || lost(clue)) return;
    find?.();
    assert.ok(usable(clue) || withheld(clue), `nobody can learn ${clue}`);
  };
  x.pin = (clue) => {
    if (pinned(clue) || lost(clue)) return;
    const t = holders(clue).find((id) => canPin(party, id, clue)) ?? holders(clue)[0];
    x.go(t, 'dixie_drive_in');
    const r = g.as(t, EV.CLUE_PIN, { clueId: clue, via: 'hand' });
    if (withheld(clue)) assert.equal(r.code, ERR.LOCKED, `${t} was paid to keep ${clue} back`);
    else assert.ok(r.ok, `pin ${clue}: ${r.message}`);
  };
  /** Pin two notes and tie them, unless one was lost in Act 1 or is being held back. */
  x.solve = (...ids) => {
    for (const id of ids) {
      if (party.board.deductions.includes(id)) continue;
      const d = content.deductions[id];
      const pair = d.links ?? d.linksAny.filter((c) => !withheld(c)).slice(0, 2);
      pair.forEach(x.pin);
      if (!pair.every(pinned)) continue; // the check at the end of the act says whether that was allowed
      w.link(...pair);
      assert.ok(party.board.deductions.includes(id), `${pair.join(' + ')} should make ${id}`);
    }
  };
  return x;
}

/** Answers every meeting still open. plan: { remy: 'take' | 'refuse' | 'wait' | 'confess' }. 'take' keeps quiet to the end. */
function answerOffers(g, x, plan) {
  for (const t of TOWNIE_IDS) {
    x.seat(t);
    for (let i = 0; i < 8; i++) {
      const m = g.view(t).offer?.meeting;
      const choice = plan[m?.townieId] ?? 'refuse';
      if (!m || (choice === 'wait' && m.state === 'wait')) break;
      assert.ok(g.as(t, EV.OFFER_CHOOSE, { choice: choice === 'confess' ? 'take' : choice }).ok, `${t} answers ${choice}`);
    }
  }
  for (const t of TOWNIE_IDS) {
    if (stateOf(g.party, t) !== 'taken' || plan[t] === 'take') continue;
    x.go(t, 'dixie_drive_in');
    assert.ok(g.as(t, EV.OFFER_CHOOSE, { choice: 'confess' }).ok, `${t} cannot confess`);
    assert.ok(x.pinned(`offer_${t}`), `${t}'s confession goes on the board`);
  }
}

function village(x) {
  x.go('trey', 'indian_village');
  if (x.did('village_rude')) x.act('trey', 'broom', 'use');
  if (!x.did('village_paid')) x.act('trey', 'coffee_can', 'use');
  if (!x.did('village_ice')) x.act('trey', 'ice', 'use');
  if (!x.did('village_invited')) { x.act('trey', 'celestine', 'talk'); x.leave('trey'); }
  x.go('trey', 'village_porch');
  if (x.did('chair_sat')) x.act('trey', 'empty_chair', 'use');
  if (!x.did('plate_out')) { x.act('trey', 'celestine', 'talk'); x.leave('trey'); }
  if (!x.did('village_ate')) x.act('trey', 'plates', 'use');
  if (!x.did('village_washed')) x.act('trey', 'dishpan', 'use');
  x.act('trey', 'celestine', 'talk');
  x.say('trey', /nine o'clock|once more/);
  x.leave('trey');
}
function charm(g, x) {
  const holder = () => TOWNIE_IDS.find((t) => g.party.townies[t].inventory.includes('ghost_ear'));
  if (!x.did('odalie_back')) {
    x.go('delphine', 'botanica');
    if (!x.did('apron_on')) x.act('delphine', 'shop_apron', 'use');
    x.act('delphine', 'odalie', 'talk'); x.say('delphine', 'Wipe your feet.');
  }
  if (!holder()) { x.at('delphine', 'botanica_back', 'odalie', 'talk'); x.say('delphine', 'You wanted to see me.', 'I thought I was hiding it.'); x.leave('delphine'); }
  const h = holder(); assert.ok(h, 'nobody can get the ghost_ear');
  if (h === 'delphine') return;
  x.go('delphine', 'dixie_drive_in'); x.go(h, 'dixie_drive_in');
  assert.ok(g.as(h, EV.ITEM_GIVE, { townieId: 'delphine', itemId: 'ghost_ear' }).ok, 'the charm goes back to Delphine');
}
function heist(g, x) {
  const holds = (t, hold) => assert.equal(g.party.townies[t].hold, hold, `${t} should be holding ${hold}`);
  x.at('trey', 'delta_lady_saloon', 'card_table', 'use');
  x.say('trey', /^Deal me/, 'Keep dealing, and hush.'); holds('trey', 'cards');
  x.at('remy', 'delta_lady_deck', 'davit_winch', 'use');
  if (g.view('remy').talk) x.say('remy', 'Take the skiff up.', 'When he sits down at the gangway.', 'Hold it right there.');
  holds('remy', 'davit');
  x.at('delphine', 'pilothouse', 'safe', 'use');
  if (x.offered('delphine', "The woman who's counting.")) x.say('delphine', "The woman who's counting.");
  x.say('delphine', 'Turn the dial.', 'Leave it how you found it.', 'Out the way we came.');
}
function ballot(g, vote) {
  if (!g.party.vote) return;
  const { options } = g.engine.content.votes[g.party.vote.id];
  const option = options.some((o) => o.id === vote) ? vote : options[0].id;
  for (const p of Object.values(g.party.players)) if (p.connected && !g.party.vote.result) assert.ok(g.send(p.token, EV.VOTE_CAST, { option }).ok);
  assert.ok(g.send(Object.values(g.party.players).find((p) => p.connected).token, EV.VOTE_CLOSE).ok, 'the ballot closes');
  g.skipFilms();
}

const STEPS = {
  offers: (g, x, o) => answerOffers(g, x, o.offers),
  witnesses(g, x) { for (const c of Object.keys(WITNESS)) x.need(c, () => x.hear(c)); x.solve('nobody_saw'); },
  jail(g, x) {
    x.need('josie_flyer', () => x.at('maisie', 'parish_jail', 'desk_photo', 'look'));
    if (!x.did('back_room_done')) { x.at('maisie', 'parish_jail', 'back_room_door', 'use'); g.skipFilms(); }
    assert.ok(x.did('back_room_done'), 'somebody should see the back room');
    x.at('maisie', 'parish_jail', 'gideon', 'talk'); x.talkOut('maisie');
  },
  tailgate(g, x) { if (!x.did('jury_signed') && !x.did('tailgate_sat')) { x.at('trey', 'dixie_drive_in', 'sheriff_mouton', 'talk'); x.say('trey', 'Are you all right, Sheriff?', 'Is Gideon all right?', "What's the seventeenth?", 'What was she like?', 'What do you think happened?', 'Did you see her go?', 'And Gideon?', 'Goodnight, Sheriff.'); assert.ok(x.did('tailgate_sat'), 'somebody should sit with the sheriff'); } },
  leftovers(g, x) { // Act 1's own cards can still be made
    x.need('planks', () => x.at('remy', 'old_landing', 'pier_boards', 'look'));
    x.need('josie_echo', () => x.at('delphine', 'dixie_drive_in', 'speaker_pole', 'look'));
    x.need('limp_tape', () => x.at('maisie', 'town_square', 'reviewing_stand', 'use')); // if she missed him on Tuesday
    x.solve('stopped_limping', 'same_walk', 'pruitt_hunting', 'josie_ran');
  },
  clinic(g, x) {
    x.need('table_echo', () => x.at('delphine', 'clinic', 'exam_table', 'look'));
    x.need('hip_film', () => { x.at('remy', 'clinic_records', 'film_cabinet', 'use'); x.say('remy', 'G to L', 'GUIDRY, ALCIDE', 'Put it back straight.'); });
    x.solve('wrong_name');
  },
  magnolia(g, x) {
    x.need('general_flinch', () => { x.at('delphine', 'magnolia_rest', 'general', 'talk'); x.say('delphine', 'What happened here in 1867?', 'Good day, General.'); });
    x.need('general_diary', () => { x.at('maisie', 'magnolia_library', 'general_diary', 'use'); x.say('maisie', 'Work on the first word.', 'NOTARY', 'DATE', 'DEED', 'Close the book.'); });
    x.solve('bought_date');
  },
  plant_row(g, x) {
    x.need('josie_radios', () => { x.at('trey', 'plant_row', 'earline', 'talk'); x.say('trey', 'Who lived in the end house?'); x.leave('trey'); });
    x.need('josie_hours', () => x.at('remy', 'plant_row', 'time_shack', 'use'));
    x.need('untouched_plate', () => x.at('trey', 'police_jury', 'filing_cabinet', 'look'));
    x.need('riverfront_map', () => x.at('maisie', 'police_jury', 'renewal_map', 'look'));
    x.solve('josie_reasons', 'cold_supper');
  },
  village(g, x) {
    x.need('fabre_supper', () => village(x));
    x.need('pipeline_paper', () => x.at('maisie', 'village_porch', 'door_letter', 'look'));
    x.solve('somebody_saw', 'yes_first');
  },
  carnival(g, x) {
    if (!x.did('banner_clean')) { x.at('trey', 'carnival_lot', 'ladder', 'use'); x.at('remy', 'carnival_lot', 'banner_paint', 'use'); }
    assert.ok(x.did('banner_clean'), 'the ladder and the brush should clean the banner');
    x.need('wagon_step', () => x.at('remy', 'carnival_back', 'wagon_step', 'look'));
    x.need('zelda_boots', () => { x.at('remy', 'carnival_back', 'zelda', 'talk'); x.show('remy', 'wagon_step'); x.leave('remy'); });
    x.need('zelda_quiet', () => { x.at('delphine', 'carnival_back', 'zelda', 'talk'); x.say('delphine', "You've played this town before."); x.leave('delphine'); });
    x.solve('not_gideon', 'same_dust');
  },
  botanica(g, x) {
    charm(g, x);
    x.need('salve_tins', () => { x.at('remy', 'botanica_back', 'odalie', 'talk'); x.show('remy', 'rope_burn'); x.leave('remy'); });
    x.need('step_echo', () => x.at('delphine', 'carnival_back', 'wagon_step', 'look'));
    x.solve('monday_salve', 'said_sorry');
  },
  boat(g, x) {
    x.need('winch_counter', () => x.at('remy', 'delta_lady_deck', 'davit_winch', 'look'));
    x.need('deck_marks', () => x.at('remy', 'delta_lady_deck', 'deck_boards', 'look'));
    x.need('boat_tape', () => heist(g, x));
    x.solve('wrong_walk');
  },
  ghost(g, x) { x.need('ghost_remembers', () => { x.at('delphine', 'cemetery', 'green_ghost', 'talk'); x.talkOut('delphine'); }); },
  board(g, x) { for (const [id, c] of Object.entries(g.engine.content.clues)) if (c.act === 2 && !id.startsWith('offer_')) x.pin(id); },
  signed(g, x) {
    if (x.did('jury_signed')) return;
    if (!x.pinned('heard_wendell') && !g.party.townies.trey.notes.includes('heard_wendell')) x.hear('heard_wendell');
    x.at('trey', 'police_jury', 'wendell', 'talk');
    x.say('trey', 'We want to speak on Thursday.', 'Pick up the pencil.', 'Sign it. Thursday night.'); g.skipFilms();
    x.at('trey', 'parish_jail', 'sheriff_mouton', 'talk'); assert.match(g.view('trey').talk.key, /desk_/, 'the back room should stay with him'); x.leave('trey');
  },
  jury(g, x, { last }) {
    if (x.did('jury_lost')) return;
    x.at('trey', 'police_jury', 'microphone', 'use');
    x.say('trey', 'B.J. Tolliver killed Percy Landry.', "Here's what we've got.");
    const { choices } = g.engine.content.talks.police_jury.nodes.floor;
    for (const c of choices.filter((y) => g.party.board.deductions.includes(y.if?.deduced))) x.say('trey', c.label, "There's more.");
    x.say('trey', "He did it. That's what we've got.");
    x.say('trey', x.offered('trey', last) ? last : "We don't know how.");
    g.skipFilms();
    assert.ok(x.did('jury_lost'), 'the vote should pass');
  },
  ballot: (g, x, { vote }) => ballot(g, vote),
};

/** Plays from wherever the party is now, Act 1 included. `until` stops once that step is done. */
export function playAct2(g, { offers = {}, vote = 'pruitt', last = 'He ran. He can run.', until } = {}) {
  if (g.party.act < 2) playAct1(g);
  const x = guide2(g);
  g.skipFilms();
  x.leaveTalks();
  ballot(g, vote);
  for (const [id, step] of Object.entries(STEPS)) { step(g, x, { offers, vote, last }); if (id === until) return x; }
  assert.ok(x.did('episode_over'), 'Act 2 should end');
  for (const [id, d] of Object.entries(g.engine.content.deductions)) {
    const excused = (d.links ?? []).some((c) => x.lost(c) || x.withheld(c));
    assert.equal(g.party.board.deductions.includes(id), !excused, `${id} should ${excused ? 'not ' : ''}be on the board`);
  }
  return x;
}
