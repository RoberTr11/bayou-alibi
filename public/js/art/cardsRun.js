// Film cards for Make Him Run (E3.3). cards.js hands them on. Placeholder until real art exists.
import { rng } from './kit.js';

const W = 640;
const H = 360;

// Friday in the Square, for the rehearsal: the stand at one end, and nobody anywhere.
function square(k) {
  k.fade(0, 0, W, 220, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, W, 226, 58, '#5f8f5e', 21).box(0, 220, W, 14, '#a39f96').ground(0, 234, W, 126, '#c08e56', '#96693e', '#e0b97e', 6);
  k.box(0, 110, 74, 126, '#2b4a45').box(0, 104, 80, 8, '#c3d19a').box(12, 150, 46, 50, '#1d2a4a');
  k.box(424, 206, 216, 60, '#c08e56').box(424, 206, 216, 5, '#e0b97e').box(430, 92, 6, 116, '#d8d2c4').box(424, 84, 216, 26, '#c4472e').text("FOUNDERS' DAY 150", 536, 102, 14, '#fff4d6', 'center', 'Georgia, serif');
  for (let i = 0; i < 9; i++) k.oval(438 + i * 26, 220, 14, 10, i % 2 ? '#fff4d6' : (i % 4 ? '#c4472e' : '#2f4a7a'));
  for (let i = 0; i < 3; i++) k.box(400 - i * 12, 226 + i * 14, 26 + i * 12, 14, i % 2 ? '#96693e' : '#c08e56');
}

function bees(k, t, x, y, n, spread) {
  const r = rng(77);
  for (let i = 0; i < n; i++) { const a = r() * 6.3 + t * (2 + r() * 3); const d = spread * (0.3 + r() * 0.7); k.box(x + Math.cos(a) * d * 1.4, y + Math.sin(a * 1.3) * d, 4, 3, i % 3 ? '#c9a24b' : '#2a1c14'); }
}

// B.J. Tolliver in white linen. `s` is his size, `go` swings the legs, `hat` puts it in his hand.
export function linen(k, x, y, s, go, hat) {
  const l = Math.sin(go) * 22 * s;
  k.line(x, y - 34 * s, x + l * 0.7, y - 18 * s, '#d8d2c4', 9 * s).line(x + l * 0.7, y - 18 * s, x + l * 1.2 + 6 * s, y - 2 * s, '#d8d2c4', 7 * s).line(x, y - 34 * s, x - l * 0.7, y - 18 * s, '#f2dfaa', 9 * s).line(x - l * 0.7, y - 18 * s, x - l * 1.2 + 6 * s, y - 2 * s, '#f2dfaa', 7 * s);
  k.poly('#fff4d6', [x - 13 * s, y - 72 * s], [x + 11 * s, y - 72 * s], [x + 13 * s, y - 32 * s], [x - 13 * s, y - 32 * s]).box(x - 8 * s, y - 70 * s, 3 * s, 20 * s, '#8f2f27').oval(x - 3 * s, y - 83 * s, 9 * s, 11 * s, '#e8b088').box(x - 4 * s, y - 95 * s, 13 * s, 7 * s, '#d8d2c4').box(x - 10 * s, y - 85 * s, 3 * s, 3 * s, '#14232a');
  const hx = hat ? x + 26 * s : x - 3 * s; const hy = hat ? y - 84 * s : y - 92 * s;
  if (hat) k.line(x + 8 * s, y - 66 * s, x + 24 * s, y - 78 * s, '#fff4d6', 6 * s).line(x - 8 * s, y - 66 * s, x - 24 * s, y - 56 * s, '#fff4d6', 6 * s);
  k.box(hx - 16 * s, hy, 32 * s, 4 * s, '#fff4d6').box(hx - 9 * s, hy - 9 * s, 18 * s, 9 * s, '#fff4d6').box(hx - 9 * s, hy - 3 * s, 18 * s, 3 * s, '#8f2f27');
}
const cane = (k, x, y) => k.line(x, y, x + 58, y - 3, '#2a1c14', 4).box(x - 8, y - 4, 13, 7, '#d8d2c4').box(x - 6, y - 3, 2, 2, '#c4472e');

export const RUN_CARDS = {
  run_bees(k, t) {
    square(k);
    linen(k, 520, 208, 0.9, 0.2, false);
    k.line(498, 150, 494, 206, '#2a1c14', 4).box(488, 146, 12, 6, '#d8d2c4').box(468, 144, 3, 64, '#3b3b3f').oval(468, 140, 6, 8, '#14232a');
    k.box(352, 232, 38, 50, '#fff4d6').box(348, 226 - Math.min(6, t * 4), 46, 6, '#a39f96').box(368, 234, 6, 46, '#c4472e');
    const p = Math.min(1, t * 0.45);
    bees(k, t, 370 + 100 * p, 222 - 84 * p, 46, 16 + 22 * p);
  },
  run_sprint(k, t) {
    const gone = Math.max(0, t - 1.1);
    const x = 392 - Math.min(t, 1.1) * 130; // off the stand, and then we keep up with him
    if (!gone) { square(k); cane(k, 470, 203); } else {
      k.fade(0, 0, W, 220, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, W, 226, 58, '#5f8f5e', 21).box(0, 220, W, 14, '#a39f96').fade(0, 234, W, 126, '#c08e56', '#96693e');
      const p = gone * 210;
      for (let i = 0; i < 4; i++) { const fx = ((i * 230 + p) % 920) - 180; k.box(fx, 96 + i * 9, 130, 140 - i * 9, ['#2b4a45', '#8f2f27', '#6b6a68', '#5a1f1f'][i]).box(fx - 4, 92 + i * 9, 138, 8, '#c9a24b').box(fx + 16, 156, 60, 48, '#1d2a4a').box(fx + 90, 166, 28, 70, '#2a1c14'); }
      for (let i = 0; i < 14; i++) k.box(((i * 61 + p * 1.6) % (W + 60)) - 50, 250 + (i * 29) % 100, 40, 2, '#e0b97e');
    }
    linen(k, x, 316 - Math.abs(Math.sin(t * 13)) * 14, 1.25, t * 13, true);
    for (let i = 0; i < 4; i++) k.oval(x + 44 + i * 20, 318 - i * 2, 9 - i * 2, 4, '#e0b97e');
    bees(k, t, x + 130, 230, 34, 28);
  },
  run_polaroid(k, t) {
    k.box(0, 0, W, H, '#4a3020').planks(0, 0, W, H, '#4a3020', '#2a1c14', 6).poly('#2a1c14', [196, 28], [452, 36], [444, 346], [188, 338]).box(190, 20, 256, 310, '#fff4d6').box(208, 38, 220, 220, '#93b5d1');
    k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(208, 38, 220, 220); k.ctx.clip();
    k.box(208, 194, 220, 64, '#c08e56').box(364, 150, 70, 48, '#c4472e').box(364, 150, 70, 4, '#e0b97e'); cane(k, 372, 148);
    linen(k, 296, 212, 1.4, 1.5, true);
    k.oval(300, 236, 34, 5, '#96693e');
    k.ctx.globalAlpha = Math.max(0, 1 - t * 0.3); k.box(208, 38, 220, 220, '#6b6a68'); k.ctx.globalAlpha = 1;
    k.ctx.restore();
  },
  run_cane(k, t) {
    square(k);
    cane(k, 470, 203);
    const step = t / 1.3;
    const x = 110 + (Math.floor(step) + Math.min(1, (step % 1) * 2.5)) * 16;
    linen(k, x, 300 + Math.abs(Math.sin(step * Math.PI)) * 4, 0.9, 0.35, false);
    bees(k, t, 468, 140, 7, 12);
  },
};
