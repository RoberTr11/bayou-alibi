// Drawing helpers for the manual: animated canvases, sprites, faces and rhythm tracks.
import { canvas, brush } from '../public/js/art/kit.js';
import { snap } from '../public/js/art/palette.js';
import { paintSprite, paintPortrait, FRAME } from '../public/js/art/people.js';
import * as town from '../public/js/art/scenesTown.js';
import * as dark from '../public/js/art/scenesDark.js';
import { playTaps } from '../public/js/audio/synth.js';

export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let D = null;
export const use = (data) => { D = data; };
const spec = (id) => D.townies[id]?.sprite ?? D.game.sprites[id];
export const first = (id) => D.townies[id].name.split(' ')[0];

const sheets = new Map();
const sheet = (id) => { if (!sheets.has(id)) sheets.set(id, paintSprite(spec(id))); return sheets.get(id); };

export function people(ctx, t, list) {
  for (const p of [...list].sort((a, b) => a.y - b.y)) {
    const f = p.walk ? [1, 0, 2, 0][Math.floor(t * 7) % 4] : 0;
    ctx.save();
    ctx.globalAlpha = p.alpha ?? 1;
    ctx.translate(Math.round(p.x), Math.round(p.y));
    if (p.left) ctx.scale(-1, 1);
    ctx.drawImage(sheet(p.id), f * FRAME.w, 0, FRAME.w, FRAME.h, -FRAME.w / 2, -FRAME.h, FRAME.w, FRAME.h);
    ctx.restore();
  }
}

// Repaints a canvas about 16 times a second, but only while it is on screen.
export function paint(cv, draw, backdrop, shift = 0) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const k = brush(ctx);
  let back = null;
  if (backdrop) {
    const w = D.locations[backdrop].size.w;
    const [c, x] = canvas(w, 360);
    ({ ...town, ...dark })[backdrop](brush(x), w);
    snap(x, w, 360);
    back = c;
  }
  let t0 = performance.now();
  let seen = false;
  const frame = () => {
    const t = calm ? 4.6 : (performance.now() - t0) / 1000;
    if (back) ctx.drawImage(back, -shift, 0);
    draw(k, t, ctx);
    if (!back) snap(ctx, cv.width, cv.height, 6);
  };
  const loop = () => { if (!seen) return; frame(); setTimeout(() => requestAnimationFrame(loop), 60); };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) loop(); }).observe(cv);
  frame();
  return { restart() { t0 = performance.now(); } };
}

export function faceInto(cv, id, mood = 'calm') {
  cv.getContext('2d').drawImage(paintPortrait(spec(id), mood), 0, 0);
}

export function whoRow(host, onPick) {
  const pick = (id) => { [...host.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); onPick(id); };
  for (const id of Object.keys(D.townies)) {
    const b = document.createElement('button');
    b.dataset.id = id;
    b.append(paintPortrait(spec(id)), first(id));
    b.onclick = () => pick(id);
    host.append(b);
  }
  return pick;
}

export function track(host, taps, span = Math.max(...taps) * 1.06) {
  host.replaceChildren(...taps.map((ms) => { const i = document.createElement('i'); i.style.left = `${(ms / span) * 96}%`; return i; }));
}
export function playOn(host, taps) {
  playTaps(taps);
  [...host.children].forEach((i) => i.classList.remove('on'));
  taps.forEach((ms, n) => setTimeout(() => host.children[n]?.classList.add('on'), ms));
}
