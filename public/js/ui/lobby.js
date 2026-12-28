// Title screen: start, join, rejoin, restore a save, and the waiting room.
import { EV, TOWNIE_IDS } from '/shared/protocol.js';
import { el, swap, toast } from './dom.js';
import { face } from '../art/faces.js';
import { loadFallbackSession, loadSnapshot, saveSession } from '../net/session.js';
import { unlock } from '../audio/synth.js';
import { canvas, brush } from '../art/kit.js';
import { snap } from '../art/palette.js';
import { CARDS } from '../art/cards.js';

function poster() {
  const [c, ctx] = canvas(640, 360);
  CARDS.pier_runner(brush(ctx), 4.6);
  snap(ctx, 640, 360);
  c.className = 'pix poster';
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'A man in a green cardigan runs down a pier at night, dropping cards');
  return c;
}

export function lobby(app, host) {
  let mode = 'home';
  let name = loadFallbackSession()?.name ?? '';
  let code = '';
  let pick = 'remy';

  const townieCard = (id, { taken, on, onclick }) => {
    const t = app.content.townies[id];
    return el('button', { onclick, disabled: taken, class: on ? 'on' : '', 'aria-pressed': String(Boolean(on)) },
      el('.row', {}, face(id), el('b', {}, t.name.split(' ')[0], el('br'), el('span.dim', {}, t.ability))), el('span', {}, t.does), el('span.dim', {}, taken ? 'Taken' : t.blurb));
  };

  async function enter(event, payload) {
    unlock();
    const r = await app.send(event, payload);
    if (r.ok) { saveSession({ partyCode: r.partyCode, playerToken: r.playerToken, name }); }
  }

  function form(joining) {
    const nameIn = el('input', { value: name, maxLength: 16, placeholder: 'Your name', 'aria-label': 'Your name', oninput: (e) => { name = e.target.value; } });
    const codeIn = el('input', { value: code, maxLength: 4, placeholder: 'Party code', 'aria-label': 'Party code', autocapitalize: 'characters', oninput: (e) => { code = e.target.value; } });
    return [
      el('.row', {}, el('button.small', { onclick: () => { mode = 'home'; draw(); } }, 'Back')),
      el('h2', {}, joining ? 'Join a party' : 'Start a party'), nameIn, joining && codeIn,
      !joining && el('p.dim', {}, 'Pick a townie. You can swap to any free one at any time, even in the middle of the game.'),
      !joining && el('.people', {}, TOWNIE_IDS.map((id) => townieCard(id, { on: pick === id, onclick: () => { pick = id; draw(); } }))),
      el('button.main', { onclick: () => {
        if (!name.trim()) { toast('Who are you?', 'Type a name first.', { bad: true }); return; }
        if (joining) enter(EV.PARTY_JOIN, { partyCode: code, name }); else enter(EV.PARTY_CREATE, { name, townieId: pick });
      } }, joining ? 'Join' : 'Open the doors'),
    ];
  }

  function home() {
    const back = loadFallbackSession();
    const save = loadSnapshot();
    const mine = back?.playerToken && save?.players?.[back.playerToken] && save.status === 'PLAYING';
    if (app.net.solo) {
      return [
        el('h1', {}, 'Bayou Alibi'), poster(),
        el('p', {}, 'Louisiana, July 1991. A schoolteacher is in the river, a giant is in the jail, and at nine o\'clock on Sunday the same cane was heard in two places.'),
        el('.row', {}, app.net.hasSave() && el('button.main', { onclick: () => { unlock(); app.net.resume(); } }, 'Continue'), el('button', { class: app.net.hasSave() ? '' : 'main', onclick: () => { unlock(); app.net.begin(); } }, app.net.hasSave() ? 'Start over' : 'Play Act 1 alone')),
        el('p.dim', {}, 'In this solo version you play all four townies. Tap a face at the top to become them: each one notices different things. Online, those are your friends.'),
      ];
    }
    return [
      el('h1', {}, 'Bayou Alibi'), poster(),
      el('p', {}, 'Louisiana, July 1991. A schoolteacher is in the river, a giant is in the jail, and at nine o\'clock on Sunday the same cane was heard in two places.'),
      el('.row', {}, el('button.main', { onclick: () => { mode = 'create'; draw(); } }, 'Start a party'), el('button', { onclick: () => { mode = 'join'; draw(); } }, 'Join with a code')),
      back?.partyCode && el('button', { onclick: () => { saveSession(back); app.net.rejoin().then((r) => { if (!r.ok) toast('Not running', mine ? 'The server forgot that game. Use "Restore your save" below.' : r.message, { bad: true }); }); } }, `Rejoin ${back.partyCode} as ${back.name || 'yourself'}`),
      mine && el('button', { onclick: () => { saveSession(back); enter(EV.PARTY_RESTORE, { snapshot: save, playerToken: back.playerToken }); } }, `Restore your save (party ${save.code})`),
      el('p.dim', {}, 'One to four players. Townies nobody is playing tag along with you.'),
    ];
  }

  function room(view) {
    const by = (id) => view.players.find((p) => p.townieId === id);
    return [
      el('h2', {}, 'The Drive-In is open'), el('p.dim', {}, 'Send your friends this code. They can also join later, mid-game.'), el('div.code', {}, view.code),
      el('.people', {}, TOWNIE_IDS.map((id) => { const p = by(id); return townieCard(id, { on: view.you.townieId === id, taken: p && p.pid !== view.you.pid, onclick: () => app.send(EV.TOWNIE_TAKE, { townieId: id }) }); })),
      el('p', {}, view.players.map((p) => `${p.name}${p.host ? ' (host)' : ''}${p.connected ? '' : ' (away)'}`).join(', ')),
      view.you.host ? el('button.main', { onclick: () => { unlock(); app.send(EV.PARTY_START); } }, view.players.length === 1 ? 'Start alone (you play all four)' : `Start with ${view.players.length}`) : el('p', {}, 'Waiting for the host to start.'),
    ];
  }

  function draw() {
    const v = app.view;
    swap(host, el('.lobby', {}, v ? room(v) : mode === 'home' ? home() : form(mode === 'join')));
  }
  return { draw, reset() { mode = 'home'; draw(); } };
}
