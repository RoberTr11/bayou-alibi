// Tolliver's private offer. The server only ever sends this to the one player it is for (game/offers.js).
import { EV } from '/shared/protocol.js';
import { el, sheet, toast } from './dom.js';
import { face } from '../art/faces.js';

export function offerPanel(app) {
  let open = null;      // the sheet on screen, if any
  let openFor = null;   // whose meeting it shows
  let reading = false;  // an answer is on screen: do not replace it with the next meeting yet
  const tabs = el('div', { id: 'offer-tabs' });
  document.body.append(tabs);

  function close() {
    open?.remove();
    open = null; openFor = null; reading = false;
    if (app.view) sync(app.view);
  }

  function show(title, ...kids) {
    open?.remove();
    open = sheet(title, null, el('.offer', {}, ...kids));
    document.body.append(open);
  }

  function reply(text) {
    reading = true;
    show('Mr. Tolliver', Object.assign(face('tolliver', 'calm'), { className: 'face pix' }), el('p', {}, text), el('.row', {}, el('button.main', { onclick: close }, 'Close')));
  }

  async function choose(m, choice) {
    const r = await app.send(EV.OFFER_CHOOSE, { choice });
    if (r.ok) reply(r.reply);
  }

  function meeting(m) {
    openFor = m.townieId;
    show(`Mr. Tolliver, to ${m.name}`,
      Object.assign(face('tolliver', 'calm'), { className: 'face pix' }),
      m.pitch.map((line) => el('p', {}, line)),
      el('.row', {},
        el('button.main', { onclick: () => choose(m, 'take') }, 'Take it'),
        el('button', { onclick: () => choose(m, 'refuse') }, 'Refuse'),
        el('button', { onclick: () => choose(m, 'wait') }, 'Ask for time')));
  }

  function confirmConfess() {
    show('Confess',
      el('p', {}, 'This goes on the board for everyone to read. It cannot be taken back.'),
      el('.row', {},
        el('button.main', { onclick: async () => { const r = await app.send(EV.OFFER_CHOOSE, { choice: 'confess' }); if (r.ok) reply(r.reply); } }, 'Tell them'),
        el('button', { onclick: close }, 'Not yet')));
  }

  function sync(v) {
    const o = v.offer;
    const m = o?.meeting;
    if (m?.state === 'pending' && !v.film && !v.talk && !v.river && !reading && openFor !== m.townieId) meeting(m);
    if (open && !reading && !m && !o?.confess) { open.remove(); open = null; openFor = null; }
    const buttons = [];
    if (m?.state === 'wait' && !open) buttons.push(el('button.small', { onclick: () => meeting(m) }, 'Mr. Tolliver is waiting'));
    if (o?.confess) buttons.push(el('button.small', { onclick: confirmConfess }, 'Confess'));
    tabs.replaceChildren(...buttons);
  }

  return { sync };
}
