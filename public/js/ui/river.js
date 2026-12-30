// The river. Each player sees one station and nothing of the other three, so somebody has to say it out loud.
import { EV, LIMITS } from '/shared/protocol.js';
import { el, sheet, swap, clearToasts } from './dom.js';
import { face } from '../art/faces.js';

const STATIONS = [['remy', 'Wheel'], ['delphine', 'Bow'], ['maisie', 'Searchlight'], ['trey', 'Radio']];
const TITLE = { wheel: 'The wheel', bow: 'The bow', light: 'The searchlight', radio: 'The radio' };

export function riverPanel(app) {
  let open = null;
  let timer = null;
  const body = el('.river', { style: 'display: grid; gap: 12px' });
  const pull = el('i');
  const heardList = el('ul.log.heard', { 'aria-live': 'polite', 'aria-label': 'Shouts' });
  // This box is never redrawn, so a friend's click cannot take the words out of it.
  const words = el('input', { maxLength: LIMITS.CHAT_MAX, placeholder: 'Shout to the others', 'aria-label': 'Shout to the others' });
  const shout = el('form', { onsubmit: (e) => { e.preventDefault(); const text = words.value.trim(); if (text) app.send(EV.CHAT_SAY, { text, radio: true }); words.value = ''; } }, words, el('button', { type: 'submit' }, 'Shout'));

  const lever = (action, label, on) => el('button', { 'data-key': action, class: on ? 'on' : '', 'aria-pressed': on === undefined ? undefined : String(on), onclick: () => app.send(EV.RIVER_DO, { action }) }, label);

  const SEES = {
    wheel: (r) => [
      el('.sees', {}, el('p', {}, 'Fog on the glass. You can\'t see the river from here. Somebody has to tell you.'), el('p', {}, 'Engine: ', el('b', {}, r.throttle === 'full' ? 'full ahead' : 'slow'))),
      el('.levers', {}, lever('slow', 'Slow', r.throttle === 'slow'), lever('full', 'Full', r.throttle === 'full'), lever('port', 'Port (left)'), lever('starboard', 'Starboard (right)')),
      el('p.dim', {}, 'Set the engine first. She goes as soon as you turn the wheel.'),
    ],
    bow: (r) => [
      el('.sees', {}, el('p', {}, r.text), el('p.ask', {}, `"${r.question}"`)),
      el('p.dim', {}, 'Work it out, and tell the wheel. Even is port. Odd is starboard.'),
    ],
    light: (r) => [
      el('.sees', {}, el('p', {}, r.seen ?? 'The light is pointing straight up, at fog.')),
      el('.levers', {}, lever('light_port', 'Light to port (left)', r.light === 'port'), lever('light_starboard', 'Light to starboard (right)', r.light === 'starboard')),
      el('p.dim', {}, 'It only shows one side at a time. Go slow by anything sticking up, unless the radio says otherwise.'),
    ],
    radio: (r) => [
      el('.sees', {}, el('p', {}, r.reply ?? r.call)),
      el('.levers.one', {}, !r.reply && lever('hail', 'Ask who\'s out there')),
      el('p.dim', {}, 'If there\'s traffic, they\'ll tell you how fast to come.'),
    ],
  };

  function crew(v) {
    return el('.crew', {}, STATIONS.map(([id, job]) => {
      const p = v.players.find((x) => x.townieId === id && x.connected);
      const mine = id === v.you.townieId;
      const who = mine ? 'You' : p ? p.name : 'Nobody';
      return el('button', { 'data-key': `go_${id}`, class: mine ? 'on' : '', disabled: Boolean(p) && !mine, 'aria-label': `${job}: ${who}${p || mine ? '' : '. Go there'}`, onclick: () => app.send(EV.TOWNIE_TAKE, { townieId: id }) }, face(id), el('b', {}, job), el('br'), el('span.dim', {}, who));
    }));
  }

  function tick() {
    const r = app.view?.river;
    const left = r?.until ? Math.max(0, r.until - app.now()) / LIMITS.RIVER_DRIFT_MS : 1;
    pull.style.width = `${Math.min(1, left) * 100}%`;
  }

  function shut() { clearInterval(timer); timer = null; open?.remove(); open = null; }

  function sync(v) {
    const r = v.river;
    if (!r || v.film?.mine) { shut(); return; }
    if (!open) {
      app.notebook.close();
      clearToasts();
      words.value = '';
      heardList.replaceChildren();
      open = sheet('The Dolores Ann', null, body);
      document.body.append(open);
      timer = setInterval(tick, 500);
    }
    const key = body.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const typing = document.activeElement === words;
    swap(body,
      crew(v),
      el('h3', {}, TITLE[r.station]),
      SEES[r.station](r),
      el('.pull', { role: 'img', 'aria-label': 'How long before the current takes her' }, pull),
      el('.paint', { role: 'img', 'aria-label': `Paint: ${r.paint} of ${r.max}` }, el('b', {}, 'Paint '), Array.from({ length: r.max }, (_, i) => el('i', { class: i < r.paint ? 'on' : '' })), el('span.dim', {}, `Stretch ${r.stretch + 1} of ${r.of}`)),
      r.log.length > 0 && el('ul.log', { 'aria-live': 'polite' }, r.log.slice(-2).map((x) => el('li', {}, x.text, x.cost ? ` Paint: ${x.cost} gone.` : ''))),
      heardList, shout);
    if (typing) words.focus();
    else if (key) body.querySelector(`[data-key="${key}"]`)?.focus();
    tick();
  }

  /** A shout stays on the panel, where the wheel can still read it. False if the river is not on screen. */
  function heard(c) {
    if (!open) return false;
    heardList.append(el('li', {}, el('b', {}, `${c.name}: `), c.text));
    while (heardList.children.length > 3) heardList.firstChild.remove();
    return true;
  }

  return { sync, heard };
}
