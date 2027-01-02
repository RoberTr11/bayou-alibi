// Conversations and testimony. Everyone sees the line; only you see what your townie noticed.
import { EV } from '/shared/protocol.js';
import { el, swap, sheet, clearToasts } from './dom.js';
import { face, icon, talker } from '../art/faces.js';
import { mouthAt, spoken } from '../art/mouth.js';
import { sfx } from '../audio/synth.js';

export function talkPanel(app, dock) {
  let key = null;
  let typing = null;
  let shown = 0;
  const first = (id) => app.content.townies[id]?.name.split(' ')[0] ?? id;

  function type(node, text, pitch, name, mouth) {
    clearInterval(typing);
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches || app.settings.instant;
    if (instant) { node.textContent = text; shown = text.length; return; }
    shown = 0;
    const said = mouth && spoken(text, name, mouth.plain);
    const step = () => {
      shown = Math.min(text.length, shown + 2);
      node.textContent = text.slice(0, shown);
      if (shown % 6 === 0) sfx.talk(pitch);
      const shape = mouth && mouthAt(text, said, shown);
      if (shape) mouth.show(shape);
      if (shown >= text.length) clearInterval(typing);
    };
    step();
    typing = setInterval(step, 26);
    node.addEventListener('click', () => { shown = text.length; step(); });
  }

  function picker(v) {
    clearToasts();
    const close = () => s.remove();
    const go = (id) => { close(); app.send(EV.TALK_PRESENT, { id }); };
    const card = (c, extra) => el('button.note', { onclick: () => go(c.id) }, el('b', {}, c.title), el('span', {}, c.text), extra && el('small', {}, extra));
    const mine = v.notes.filter((n) => !n.pinned);
    const s = sheet('Put something in front of them', close,
      v.board.deductions.length > 0 && [el('h3', {}, 'Worked out'), el('.cards.notes', {}, v.board.deductions.map((d) => card(d)))],
      v.pockets.items.length > 0 && [el('h3', {}, 'In your pockets'), el('.row', {}, v.pockets.items.map((i) => el('button', { onclick: () => go(i) }, icon(i), ` ${app.content.items[i].name}`)))],
      mine.length > 0 && [el('h3', {}, 'Only you know this'), el('.cards.notes', {}, mine.map((n) => card(n, 'Not on the board yet')))],
      v.board.pins.length > 0 && [el('h3', {}, 'On the board'), el('.cards.notes', {}, v.board.pins.map((n) => card(n)))],
      !v.board.deductions.length && !v.pockets.items.length && !mine.length && !v.board.pins.length && el('p', {}, 'You have nothing yet.'));
    document.body.append(s);
  }

  function draw(v) {
    const t = v.talk;
    const mine = t.floor === v.you.townieId;
    const fresh = t.key !== key;
    key = t.key;
    const line = el('p.line', { 'aria-live': 'polite' });
    const portrait = Object.assign(face(t.speaker, t.mood), { className: 'face pix' });
    if (fresh) type(line, t.text, t.speaker === 'tolliver' ? 120 : 160 + (t.speaker.length * 23) % 140, t.name, talker(portrait, t.speaker, t.mood));
    else line.textContent = t.text;
    const sug = Object.entries(t.suggest);
    const T = t.testimony;
    swap(dock, el('div', { id: 'talk' },
      portrait,
      el('div', {}, el('.who', {}, el('span', {}, t.name), T && el('span', {}, `${T.page + 1} of ${T.of}`)), line),
      el('.wide', {},
        t.reads.map((r) => el('.read', {}, el('b', {}, r.townieId === v.you.townieId ? 'Only you notice: ' : `${first(r.townieId)} notices: `), r.text)),
        t.others.length > 0 && el('p.noticed', {}, `${t.others.map(first).join(' and ')} noticed something. Ask.`),
        t.reply && el('p.reply', {}, el('b', {}, `${first(t.reply.by)} ${t.reply.kind === 'press' ? 'pushes' : 'tries something'}. `), t.reply.text),
        T && el('.row', {}, el('button', { disabled: !mine, 'aria-label': 'Previous statement', onclick: () => app.send(EV.TALK_PAGE, { dir: -1 }) }, 'Back'), el('button', { disabled: !mine, 'aria-label': 'Next statement', onclick: () => app.send(EV.TALK_PAGE, { dir: 1 }) }, 'Next'),
          el('button.main', { onclick: () => app.send(EV.TALK_PRESS) }, 'Press'), el('button.main', { onclick: () => picker(v) }, 'Present'),
          el('span.patience', { title: 'His patience', 'aria-label': `Patience ${T.patience} of ${T.max}` }, '●'.repeat(T.patience) + '○'.repeat(T.max - T.patience))),
        !T && t.choices.map((c) => el('button', { onclick: () => app.send(mine ? EV.TALK_CHOOSE : EV.TALK_SUGGEST, { index: c.i }) }, c.label, sug.filter(([, i]) => i === c.i).map(([id]) => el('span.sug', {}, `${first(id)} likes this `)))),
        el('.row', {},
          !T && t.canPresent && el('button', { onclick: () => picker(v) }, 'Show them something'),
          !mine && !t.outside && el('button.small', { onclick: () => app.send(EV.TALK_FLOOR) }, `${first(t.floor)} is talking. Take over`),
          mine && T && el('button.small', { onclick: () => app.send(EV.TALK_LEAVE) }, 'Walk away'),
          t.outside && el('span.dim', {}, 'You can still walk around.')))));
  }
  return { draw, reset() { key = null; clearInterval(typing); } };
}
