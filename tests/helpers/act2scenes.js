// Scenes of the Act 2 walkthrough that stand by themselves. tests/helpers/act2.js plays them.
import assert from 'node:assert/strict';
import { EV, TOWNIE_IDS } from '../../shared/protocol.js';
import { stateOf } from '../../game/offers.js';

export function village(x) {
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
/** Percy came to see his tape, and he is standing in the gravel. He has to be seen off before he can be found in the cemetery. */
export function percyHome(x) {
  if (x.did('quiz_shown') && !x.did('percy_home')) { x.at('delphine', 'dixie_drive_in', 'green_ghost', 'talk'); x.talkOut('delphine'); }
}
export function charm(g, x) {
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

/** Where the town shows what each townie told Tolliver. */
export const COST_AT = { remy: ['plant_row', 'mama_house'], maisie: ['town_square', 'news_box'], trey: ['botanica', 'bait_cooler'], delphine: ['botanica', 'shop_counter'] };
export const SHOWS = { taken: 'taken', refused: 'refused', confessed: 'refused' };
/** The line `looker` should say over there, once it is Thursday. */
export function costLine(content, t, state, looker) {
  const [place, id] = COST_AT[t];
  const { look } = content.locations[place].hotspots.find((h) => h.id === id);
  const flag = `offer_${t}_${SHOWS[state]}`;
  const r = SHOWS[state] ? look.find((x) => JSON.stringify(x.if ?? '').includes(`"${flag}"`)) : look.at(-1);
  assert.ok(r, `the town should show ${t}: ${state}`);
  return r.say[looker] ?? r.say.default;
}
export function costs(g, x) {
  if (!x.did('jury_signed')) return;
  for (const t of TOWNIE_IDS) {
    x.at('trey', ...COST_AT[t], 'look');
    const player = Object.values(g.party.players).find((p) => p.townieId === 'trey' && p.connected);
    assert.equal(g.got(player.token, EV.SAY).at(-1).text, costLine(g.engine.content, t, stateOf(g.party, t), 'trey'), `the town should show what ${t} said`);
  }
}
