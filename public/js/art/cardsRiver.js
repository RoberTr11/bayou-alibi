// Film cards for the river (E3.11), and the tug they are about. cards.js hands them on. Placeholder until real art exists.
import { lady } from './scenesDark.js';

const W = 640;
const H = 360;

// The Dolores Ann from the side, bow to the right. Her deck line is at y.
export function tug(k, x, y, s = 1) {
  const B = (a, b, w, h, c) => k.box(x + a * s, y + b * s, w * s, h * s, c);
  const P = (c, ...pts) => k.poly(c, ...pts.map(([a, b]) => [x + a * s, y + b * s]));
  P('#8f2f27', [0, 0], [214, -12], [230, -12], [214, 40], [12, 40]);
  P('#c4472e', [0, 0], [214, -12], [230, -12], [226, 2], [4, 14]);
  B(12, 36, 204, 5, '#14232a');
  for (let i = 0; i < 6; i++) { k.oval(x + (26 + i * 33) * s, y + 20 * s, 9 * s, 9 * s, '#0b1214'); k.oval(x + (26 + i * 33) * s, y + 20 * s, 4 * s, 4 * s, '#3b3b3f'); }
  B(54, -44, 104, 42, '#fff4d6'); B(54, -44, 104, 5, '#d8d2c4'); B(66, -32, 16, 18, '#2f4a7a'); B(92, -32, 16, 18, '#2f4a7a'); B(124, -34, 18, 32, '#8f2f27');
  B(82, -82, 70, 38, '#fff4d6'); B(78, -86, 78, 5, '#c4472e'); B(88, -76, 26, 17, '#93b5d1'); B(120, -76, 26, 17, '#93b5d1');
  B(38, -78, 20, 72, '#c4472e'); B(36, -82, 24, 8, '#14232a'); // stack
  B(124, -98, 3, 12, '#6b6a68'); B(118, -108, 18, 12, '#6b6a68'); B(134, -106, 4, 8, '#f2dfaa'); // searchlight
  B(98, -122, 2, 38, '#3b3b3f');
  k.text('DOLORES ANN', x + 172 * s, y + 6 * s, Math.max(7, 10 * s), '#fff4d6', 'center');
}

// Fog in flat banks. A soft edge between two grays comes out green once the palette has had it.
const bank = (k, t, y, n, c, s = 1, up = 0) => { for (let i = 0; i < n; i++) { const x = ((i * 171 + t * (7 + (i % 3) * 4)) % (W + 320)) - 160; const h = y + (i % 4) * 17 - up; k.oval(x, h, 118 * s, 15 * s, c).oval(x - 44 * s, h - 9 * s, 52 * s, 13 * s, c).oval(x + 36 * s, h - 12 * s, 60 * s, 14 * s, c); } };
const ripple = (k, t, y, n, c) => { for (let i = 0; i < n; i++) k.box(((i * 97 + t * 9) % (W + 60)) - 40, y + ((i * 29) % (H - y)), 18 + (i % 5) * 9, 1, i % 4 ? c : '#fff4d6'); };

export const RIVER_CARDS = {
  river_tug(k, t) {
    k.fade(0, 0, W, 206, '#93b5d1', '#d8d2c4').trees(0, W, 206, 60, '#5f8f5e', 17).box(0, 200, W, H - 200, '#5a7fae').fade(0, 200, W, 160, '#5a7fae', '#2f4a7a');
    ripple(k, t, 208, 40, '#93b5d1');
    bank(k, t, 172, 6, '#d8d2c4'); bank(k, t * 1.4, 214, 5, '#fff4d6', 0.8);
    tug(k, 150, 244 + Math.sin(t * 1.4) * 2, 1.35);
    k.planks(0, 318, W, 42, '#6e4a2e', '#4a3020', 6).box(0, 314, W, 5, '#96693e');
    for (const x of [96, 330, 548]) k.box(x, 284, 14, 50, '#4a3020').box(x - 1, 282, 16, 4, '#96693e');
    k.line(103, 292, 158, 256, '#e0b97e', 3);
  },
  river_fog(k, t) {
    k.box(0, 0, W, H, '#a39f96').box(0, 236, W, H - 236, '#6b6a68');
    bank(k, t, 60, 6, '#d8d2c4', 1.3);
    k.box(214, 160, 206, 26, '#6b6a68').box(246, 146, 130, 14, '#6b6a68');
    for (let i = 0; i < 9; i++) k.box(226 + i * 21, 168, 8, 9, '#f2dfaa');
    ripple(k, t, 240, 26, '#a39f96');
    bank(k, t * 1.3, 192, 6, '#d8d2c4', 1.2); bank(k, t * 2, 262, 5, '#a39f96', 1.1); bank(k, t * 2.6, 318, 4, '#d8d2c4', 1.3);
  },
  river_lady(k, t) {
    k.fade(0, 0, W, 214, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, W, 214, 64, '#5f8f5e', 23).fade(0, 208, W, 152, '#5a7fae', '#2f4a7a');
    k.poly('#e0b97e', [40, 262], [190, 240], [420, 238], [600, 256], [470, 276], [150, 280]).poly('#f2dfaa', [80, 262], [200, 246], [400, 244], [540, 256], [420, 264], [180, 268]);
    lady(k, 176, 178, 1.05);
    for (let i = 0; i < 4; i++) k.box(431, 194 + ((i * 13 + t * 26) % 50), 35, 4, '#e8795a').oval(476 + i * 9, 246 + Math.sin(t * 6 + i) * 3, 9, 4, '#fff4d6'); // going around, and going nowhere
    ripple(k, t, 286, 24, '#93b5d1');
    bank(k, t, 190, 7, '#d8d2c4', 1.2, t * 46); bank(k, t * 1.5, 262, 6, '#fff4d6', 1.1, t * 58); // up, and off
  },
};
