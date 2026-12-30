// public/js/debug/presets.js: modular jump presets grouped by episode, act, and chapter.
export const DEBUG_PRESETS = [
  {
    episode: 'E1',
    act: 1,
    chapter: 'Start',
    name: 'Act 1 Start',
    payload: { act: 1, locationId: 'dixie_drive_in', flags: { act1_started: true } }
  },
  {
    episode: 'E1',
    act: 1,
    chapter: 'Vote',
    name: 'Act 1 Vote',
    payload: { act: 1, locationId: 'town_square', flags: { act1_started: true, act1_voted: true } }
  },
  {
    episode: 'E2',
    act: 2,
    chapter: 'Open',
    name: 'Act 2 Open (Sarge)',
    payload: { act: 2, locationId: 'town_square', flags: { act1_cane_sarge: true, act1_cane_done: true }, scriptId: 'act2_open' }
  },
  {
    episode: 'E2',
    act: 2,
    chapter: 'Open',
    name: 'Act 2 Open (Tad)',
    payload: { act: 2, locationId: 'town_square', flags: { act1_cane_tad: true, act1_cane_done: true }, scriptId: 'act2_open' }
  },
  {
    episode: 'E2',
    act: 2,
    chapter: 'Open',
    name: 'Act 2 Open (Tolliver)',
    payload: { act: 2, locationId: 'town_square', flags: { act1_cane_tolliver: true, act1_cane_done: true }, scriptId: 'act2_open' }
  },
  {
    episode: 'E2',
    act: 2,
    chapter: 'Open',
    name: 'Act 2 Open (Stranger)',
    payload: { act: 2, locationId: 'town_square', flags: { act1_cane_stranger: true, act1_cane_done: true }, scriptId: 'act2_open' }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Open',
    name: 'Act 3 Open (Pruitt)',
    payload: { act: 3, locationId: 'town_square', flags: { hired: true, gideon_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true }, scriptId: 'act3_open' }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Claire',
    name: 'Claire and the VHS (Percy told)',
    payload: { act: 3, locationId: 'dixie_drive_in', flags: { hired: true, gideon_met: true, shard_1: true, percy_told: true, ghost_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Run',
    name: 'Make Him Run (hive and lure in place)',
    payload: { act: 3, locationId: 'town_square', flags: { hired: true, gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, run_idea: true, hive_set: true, lure_set: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Page',
    name: 'The wrong apostrophe (Tolliver at the stand)',
    payload: { act: 3, locationId: 'town_square', flags: { hired: true, gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Free Hope',
    name: 'Free Hope (the page still in the monument)',
    payload: { act: 3, locationId: 'free_hope', flags: { hired: true, gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, mark_seen: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Eye',
    name: 'The eye the sun likes better (Odalie in back)',
    payload: { act: 3, locationId: 'botanica_back', flags: { hired: true, gideon_met: true, tolliver_met: true, tray_seen: true, odalie_back: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Mayor',
    name: "The Mayor's headache (under the old oak)",
    payload: { act: 3, locationId: 'town_square', flags: { hired: true, gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Route Book',
    name: 'The Route Book (the sheriff at his desk)',
    payload: { act: 3, locationId: 'parish_jail', flags: { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, tray_seen: true, boots_told: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Trial',
    name: 'The trial (nothing found on Friday)',
    payload: { act: 3, locationId: 'courthouse_steps', flags: { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, tray_seen: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Trial',
    name: 'The trial (the picture, the page and the register)',
    payload: { act: 3, locationId: 'courthouse_steps', flags: { hired: true, gideon_open: true, gideon_met: true, tolliver_met: true, tray_seen: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, tolliver_ran: true, mark_seen: true, page_found: true, hattie_met: true, register_open: true, stone_seen: true, josie_called: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'River',
    name: 'The river (no help)',
    payload: { act: 3, locationId: 'courthouse_steps', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true }, scriptId: 'all_aboard' }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'River',
    name: 'The river (Percy told, the 10-33, the call to Tulsa)',
    payload: { act: 3, locationId: 'courthouse_steps', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, percy_told: true, cb_1033: true, josie_called: true }, scriptId: 'all_aboard' }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Bar',
    name: "Freedmen's Bar (nothing found, nobody told him about Josie)",
    payload: { act: 3, locationId: 'dolores_ann', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'tolliver', act2_walker_tolliver: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, river_paint: 'clean' } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Bar',
    name: "Freedmen's Bar (the picture and the page, the route book)",
    payload: { act: 3, locationId: 'dolores_ann', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'boo', act2_walker_boo: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, river_paint: 'clean', tolliver_ran: true, page_found: true, won_silver: true, book_given: true, josie_book: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Bar',
    name: "Freedmen's Bar (everything, and the call to Tulsa)",
    payload: { act: 3, locationId: 'dolores_ann', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, river_paint: 'clean', tolliver_ran: true, page_found: true, register_open: true, won_silver: true, won_gold: true, josie_called: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Dusk',
    name: 'Dusk (nothing found, Percy not told)',
    payload: { act: 3, locationId: 'freedmens_bar', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'tolliver', act2_walker_tolliver: true, friday_heard: true, claire_seen: true, claire_met: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, on_bar: true, pruitt_sat: true, week_said: true, arrested: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Dusk',
    name: 'Dusk (the picture and the page, the route book)',
    payload: { act: 3, locationId: 'freedmens_bar', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'boo', act2_walker_boo: true, friday_heard: true, claire_seen: true, claire_met: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, on_bar: true, pruitt_sat: true, week_said: true, arrested: true, tolliver_ran: true, page_found: true, won_silver: true, percy_told: true, book_given: true, josie_book: true } }
  },
  {
    episode: 'E3',
    act: 3,
    chapter: 'Dusk',
    name: 'Dusk (everything, and the call to Tulsa)',
    payload: { act: 3, locationId: 'freedmens_bar', flags: { gideon_met: true, tolliver_met: true, act1_cane_done: true, jury_signed: true, jury_lost: true, act2_walker_done: 'pruitt', act2_walker_pruitt: true, friday_heard: true, claire_seen: true, claire_met: true, rehearsal_seen: true, monument_read: true, free_hope_seen: true, window_seen: true, order_read: true, saturday: true, trial_done: true, aboard: true, river_run: true, on_bar: true, pruitt_sat: true, week_said: true, arrested: true, tolliver_ran: true, page_found: true, register_open: true, quiz_shown: true, percy_home: true, percy_told: true, mayor_told: true, won_silver: true, won_gold: true, josie_called: true } }
  }
];
