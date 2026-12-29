// Top bar (who, objective), pockets, buttons, and the little menu that opens on a thing you tapped.
import { EV } from '/shared/protocol.js';
import { el, swap, sheet, toast, clearToasts } from './dom.js';
import { face, icon } from '../art/faces.js';
import { settings, saveSettings, applySettings } from '../settings.js';

const VERB = { look: 'Look', use: 'Use', talk: 'Talk', take: 'Take' };

export function hud(app, bar, dock, stage) {
  let menu = null;
  let held = null; // item being used on something
  const first = (id) => app.content.townies[id].name.split(' ')[0];
  const playerOf = (v, id) => v.players.find((p) => p.townieId === id);

  function drawBar(v) {
    swap(bar,
      v.townies.map((t) => {
        const p = playerOf(v, t.id);
        const cls = [t.id === v.you.townieId && 'mine', p && !p.connected && 'gone', t.locationId !== v.locationId && 'far'].filter(Boolean).join(' ');
        const state = !p ? 'free' : p.connected ? '' : 'away';
        const label = `${first(t.id)}: ${p ? p.name + (p.connected ? '' : ', away') : 'nobody playing'}, at ${app.content.locations[t.locationId].name}`;
        return el('button.chip', { class: cls, title: label, 'aria-label': label, onclick: () => openTownie(t.id) }, face(t.id), el(`span.pip${state ? `.${state}` : ''}`));
      }),
      el('button', { id: 'goal', 'aria-label': 'Current goal. Tap for a hint', onclick: () => { if (v.objective?.hint) toast('Hint', v.objective.hint); else app.send(EV.HINT_ASK); } }, el('b', {}, 'Goal '), v.objective?.text ?? '', v.objective?.hint ? el('span.dim', {}, ` ${v.objective.hint}`) : ''));
  }

  function drawDock(v) {
    if (held && !v.pockets.items.includes(held)) held = null;
    const slots = v.pockets.items.map((id) => el('button.slot', { class: held === id ? 'on' : '', title: app.content.items[id].name, 'aria-label': app.content.items[id].name, onclick: () => pocket(id) }, icon(id)));
    const pocketLabel = el('span.dim', {}, slots.length ? `${first(v.you.townieId)}'s pockets` : `${first(v.you.townieId)}'s pockets are empty`);
    const newNotes = v.notes.filter((n) => !n.pinned).length;
    swap(dock,
      el('.row', {},
        el('button.main', { onclick: () => app.notebook.open('notes') }, `Notebook${newNotes ? ` (${newNotes} unpinned)` : ''}`),
        el('button', { onclick: () => app.notebook.open('board') }, 'Board'),
        el('button', { onclick: openMap }, 'Map'),
        el('button', { class: app.world.showNames ? 'on' : '', 'aria-pressed': String(app.world.showNames), onclick: () => { app.world.showNames = !app.world.showNames; drawDock(app.view); } }, 'Names'),
        v.players.length > 1 && el('button', { onclick: () => { app.world.armPing(); toast('Point', 'Tap a spot. Everyone here will see it.'); } }, 'Point'),
        v.players.length > 1 && el('button', { onclick: openChat }, 'Chat'),
        el('button', { onclick: openSettings }, 'Settings')),
      el('div', { id: 'pockets' }, slots, pocketLabel),
      held && el('.held', {}, el('b', {}, app.content.items[held].name), ' ', app.content.items[held].desc, el('br'), el('span.dim', {}, 'Now tap a thing, a friend, or another item. Tap it again to put it away.')));
  }

  function pocket(id) {
    if (held && held !== id) { app.send(EV.ITEM_COMBINE, { a: held, b: id }); held = null; } else held = held === id ? null : id;
    drawDock(app.view);
  }

  function closeMenu() { menu?.remove(); menu = null; }

  function openAt([x, y], ...kids) {
    closeMenu();
    menu = el('div', { id: 'menu', role: 'menu' }, kids);
    document.body.append(menu);
    const s = stage.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(6, Math.min(innerWidth - m.width - 6, s.left + x - m.width / 2))}px`;
    menu.style.top = `${Math.max(6, Math.min(innerHeight - m.height - 6, s.top + y + 14))}px`;
    menu.querySelector('button')?.focus({ preventScroll: true });
  }

  function openMenu(targetId, at) {
    const v = app.view;
    const t = v.targets.find((x) => x.id === targetId);
    const def = app.content.locations[v.locationId].targets.find((x) => x.id === targetId);
    if (!t) return;
    if (held) { app.send(EV.ACT, { targetId, verb: 'use', itemId: held }); held = null; drawDock(v); return; }
    openAt(at, el('h3', {}, def.name), t.verbs.map((verb) => el('button', { role: 'menuitem', onclick: () => { closeMenu(); app.send(EV.ACT, { targetId, verb }); } }, VERB[verb])));
  }

  function openTownie(id) {
    const v = app.view;
    const t = v.townies.find((x) => x.id === id);
    const p = playerOf(v, id);
    const def = app.content.townies[id];
    const here = t.locationId === v.locationId;
    if (held && here && id !== v.you.townieId) { app.send(EV.ITEM_GIVE, { townieId: id, itemId: held }); held = null; drawDock(v); return; }
    const free = !p || !p.connected;
    const act = (event, payload) => { closeMenu(); app.send(event, payload); };
    openAt([stage.clientWidth / 2, 0], el('h3', {}, def.name), el('p', {}, el('b', {}, def.ability), `. ${def.does}`),
      el('p.dim', {}, id === v.you.townieId ? 'This is you.' : p ? `Played by ${p.name}${p.connected ? '' : ' (away)'}.` : 'Nobody is playing them.', ` At ${app.content.locations[t.locationId].name}.`),
      free && id !== v.you.townieId && el('button.main', { onclick: () => act(EV.TOWNIE_TAKE, { townieId: id }) }, `Play as ${first(id)}`),
      free && id !== v.you.townieId && here && el('button', { onclick: () => act(EV.TOWNIE_FOLLOW, { townieId: id, follow: t.follow !== v.you.pid }) }, t.follow === v.you.pid ? 'Stay here' : 'Come with me'),
      id !== v.you.townieId && here && v.pockets.items.map((i) => el('button', { onclick: () => act(EV.ITEM_GIVE, { townieId: id, itemId: i }) }, `Give: ${app.content.items[i].name}`)),
      t.carry?.map((i) => el('button', { onclick: () => act(EV.ITEM_GIVE, { townieId: v.you.townieId, itemId: i, from: id }) }, `Take: ${app.content.items[i].name}`)),
      el('button.small', { onclick: closeMenu }, 'Close'));
  }

  function openMap() {
    clearToasts();
    const v = app.view;
    const close = () => s.remove();
    const s = sheet('St. Jude\'s Bend', close, el('p.dim', {}, 'Travel to anywhere the party has already found.'),
      el('.cards', {}, Object.values(app.content.locations).map((l) => {
        const known = v.visited.includes(l.id);
        const who = v.townies.filter((t) => t.locationId === l.id).map((t) => first(t.id)).join(', ');
        return el('button', { disabled: !known || l.id === v.locationId, onclick: () => { close(); app.send(EV.TRAVEL, { locationId: l.id }); } }, el('b', {}, known ? l.name : 'Not found yet'), el('br'), el('span.dim', {}, l.id === v.locationId ? 'You are here' : who || (known ? 'Nobody there' : '')));
      })));
    document.body.append(s);
  }

  function openChat() {
    const input = el('input', { maxLength: 140, placeholder: 'Say something', 'aria-label': 'Message' });
    const close = () => s.remove();
    const say = (radio) => { if (input.value.trim()) app.send(EV.CHAT_SAY, { text: input.value, radio }); close(); };
    const s = sheet('Talk to your friends', close, input, el('.row', {}, el('button.main', { onclick: () => say(false) }, 'Say it here'), el('button', { onclick: () => say(true) }, 'CB radio, everyone')),
      el('.row', {}, ['wave', 'laugh', 'shrug', 'point', 'scared', 'cheer'].map((emote) => el('button.small', { onclick: () => { app.send(EV.EMOTE_PLAY, { emote }); close(); } }, emote))),
      el('p.dim', {}, 'Voice chat works best. This game is mostly people interrupting each other.'));
    document.body.append(s);
    input.focus();
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') say(false); });
  }

  function openSettings(app) {
    const close = () => s.remove();
    const s = sheet('Settings', close);
    const box = s.firstElementChild;
    const content = el('div', {});
    box.append(content);
    document.body.append(s);
    const render = () => swap(content,
      el('h3', {}, 'Text size'),
      el('.row', {}, ['S', 'M', 'L'].map((v) => el('button', {
        class: settings.size === v ? 'on' : '',
        'aria-pressed': String(settings.size === v),
        onclick: () => { settings.size = v; saveSettings(); applySettings(); render(); }
      }, v))),
      el('h3', {}, 'Conversation text'),
      el('button', {
        'aria-pressed': String(settings.instant),
        onclick: () => { settings.instant = !settings.instant; saveSettings(); applySettings(); render(); }
      }, settings.instant ? 'Instant text' : 'Typewriter'),
      el('h3', {}, 'Sound'),
      el('button', {
        'aria-pressed': String(!settings.sound),
        onclick: () => { settings.sound = !settings.sound; saveSettings(); applySettings(); render(); }
      }, settings.sound ? 'Sound on' : 'Sound off'),
    );
    render();
    s.querySelector('button')?.focus({ preventScroll: true });
  }

  return { holding: () => held, drawBar, drawDock, openMenu, openTownie, closeMenu };
}
