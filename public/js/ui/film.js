// Plays one cutscene beat at a time. The server decides what comes next.
import { EV } from '/shared/protocol.js';
import { el, swap } from './dom.js';
import { canvas, brush } from '../art/kit.js';
import { snap } from '../art/palette.js';
import { CARDS } from '../art/cards.js';
import { artFile } from '../art/files.js';
import { playTaps, rain, sfx } from '../audio/synth.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function filmPlayer(app) {
  let root = null;
  let ctx = null;
  let cap = null;
  let art = null;
  let run = 0;

  function build() {
    const [c, x] = canvas(640, 360);
    ctx = x;
    cap = el('.cap', { 'aria-live': 'polite' });
    root = el('div', { id: 'film', role: 'dialog', 'aria-label': 'Scene' }, c, cap);
    document.body.append(root);
    requestAnimationFrame(paint);
  }

  function paint() {
    if (!root) return;
    if (art) {
      const t = calm.matches ? Math.min(2.4, (performance.now() - art.t0) / 1000) : (performance.now() - art.t0) / 1000;
      const file = artFile(`card/${art.id}`);
      if (file) ctx.drawImage(file, 0, 0, 640, 360);
      else { CARDS[art.id](brush(ctx), t, art.text); snap(ctx, 640, 360, 6); }
    }
    setTimeout(() => requestAnimationFrame(paint), 45); // about 18 fps reads as hand-drawn, and is cheap
  }

  const pause = (ms, id) => new Promise((resolve) => { const t = setInterval(() => { ms -= 50; if (ms <= 0 || id !== run) { clearInterval(t); resolve(); } }, 50); });
  const skipBtn = () => el('button.small', { onclick: () => app.send(EV.SCRIPT_SKIP) }, 'Skip');
  // Waits for a tap, or moves on by itself after `ms`.
  const tapOr = (ms, id, kids, skippable = true) => new Promise((resolve) => {
    let t = null;
    const done = () => { clearInterval(t); resolve(); };
    swap(cap, kids, el('.row', {}, el('button.main.small', { onclick: done }, 'Continue'), skippable && skipBtn()));
    if (ms) { const end = performance.now() + ms; t = setInterval(() => { if (performance.now() > end || id !== run) done(); }, 80); }
  });

  const OPS = {
    async card(c, id) {
      art = { id: c.art, text: c.text, t0: performance.now() };
      rain(c.art.startsWith('pier'));
      swap(cap, el('.row', {}, skipBtn()));
      await pause(c.ms ?? 1500, id);
    },
    caption: (c, id) => tapOr(Math.max(c.ms ?? 0, 1400 + c.text.length * 62), id, [el('p', {}, c.text)]),
    say: (c, id) => tapOr(2400 + c.text.length * 70, id, [el('b', {}, c.name), el('p', {}, c.text)]),
    letter: (c, id) => tapOr(0, id, [el('p.dim', {}, 'An envelope. It has only your name on it.'), el('p.letter', {}, c.text), el('p.dim', {}, 'Nobody else can see this. What you tell them is up to you.')], false),
    async taps(c, id) {
      const dots = el('.beats', { 'aria-label': 'A cane tapping' }, c.at.map(() => el('i')));
      swap(cap, dots, el('.row', {}, skipBtn()));
      playTaps(c.at);
      for (let i = 0, last = 0; i < c.at.length && id === run; last = c.at[i], i++) { await pause(c.at[i] - last, id); dots.children[i].classList.add('on'); }
    },
    sfx: async (c) => { sfx[c.key]?.(); },
    wait: (c, id) => pause(c.ms, id),
    async shake() { if (!calm.matches) root.animate([{ translate: '0' }, { translate: '6px 3px' }, { translate: '-5px 2px' }, { translate: '0' }], 260); },
  };

  return {
    async play(beat) {
      const id = ++run;
      if (!root) build();
      for (const c of beat.cmds) { if (id !== run) return; await OPS[c.op](c, id); }
      if (id !== run) return;
      swap(cap, el('p.dim', {}, 'Waiting for the others...'));
      app.send(EV.SCRIPT_DONE, { scriptId: beat.scriptId, beat: beat.beat });
    },
    stop() { run += 1; rain(false); root?.remove(); root = null; art = null; },
    get playing() { return Boolean(root); },
  };
}
