// Film cards for the trial (E3.9). cards.js hands them on. Placeholder until real art exists.
import { courthouse } from './scenesFree.js';
import { linen } from './cardsRun.js';

const W = 640;
const H = 360;
const WEAR = ['#2f4a7a', '#5a1f1f', '#d8d2c4', '#3f6b4f', '#6b6a68', '#8f2f27'];
const HAIR = ['#0b1214', '#4a3020', '#a39f96', '#6e4a2e', '#fff4d6'];

// The backs of everybody's heads.
function backs(k, y, n, s) {
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * (W / n); k.box(x - 26 * s, y + 22 * s, 52 * s, 90 * s, WEAR[(i * 5 + n) % 6]).oval(x, y, 15 * s, 19 * s, HAIR[(i * 3 + n) % 5]); if (i % 4 === 1) k.oval(x, y - 6 * s, 25 * s, 6 * s, '#f2dfaa').box(x - 12 * s, y - 22 * s, 24 * s, 16 * s, '#f2dfaa'); }
}

export const TRIAL_CARDS = {
  trial_steps(k, t) {
    courthouse(k, W, 320);
    linen(k, 352, 232, 0.72, 0.15, false);
    k.line(334, 186, 331, 232, '#2a1c14', 3).box(328, 183, 8, 5, '#d8d2c4').box(306, 172, 2, 60, '#6b6a68').oval(306, 170, 4, 4, '#14232a');
    backs(k, 300, 13, 0.8); backs(k, 326, 10, 1);
    const f = Math.sin(t * 4) * 5; // one cardboard fan
    k.line(202, 332, 208 + f, 306, '#96693e', 3).oval(210 + f, 298, 13, 12, '#fff4d6');
  },
  // Maisie's recorder on a stone step, going around.
  trial_deck(k, t) {
    k.box(0, 0, W, H, '#d8d2c4').box(0, 0, W, 92, '#a39f96').box(0, 92, W, 6, '#fff4d6').box(0, 286, W, 74, '#a39f96').box(0, 282, W, 5, '#fff4d6');
    k.box(156, 102, 336, 184, '#0b1214').box(162, 106, 324, 174, '#3b3b3f').box(162, 106, 324, 6, '#6b6a68').box(186, 126, 210, 106, '#14232a').box(198, 136, 186, 84, '#fff4d6').box(208, 142, 166, 14, '#c4472e').box(222, 166, 138, 40, '#6b6a68');
    for (const x of [254, 328]) { k.oval(x, 186, 17, 17, '#0b1214').oval(x, 186, 12, 12, '#d8d2c4'); for (let i = 0; i < 3; i++) { const a = t * 2.2 + i * 2.1; k.line(x, 186, x + Math.cos(a) * 12, 186 + Math.sin(a) * 12, '#0b1214', 3); } }
    for (let y = 128; y < 226; y += 8) k.box(414, y, 56, 4, '#0b1214');
    for (let i = 0; i < 5; i++) k.box(190 + i * 42, 246 + (i === 1 ? 4 : 0), 36, 22, i === 1 ? '#c4472e' : '#a39f96');
    k.oval(450, 254, 5, 5, Math.sin(t * 5) > 0 ? '#e8795a' : '#8f2f27');
  },
  // The first book, open on a choir robe. One finger goes down the page.
  trial_book(k, t) {
    k.box(0, 0, W, H, '#5a1f1f');
    for (let i = 0; i < 9; i++) k.poly(i % 2 ? '#8f2f27' : '#5a1f1f', [i * 84 - 60, 0], [i * 84 - 16, 0], [i * 84 + 30, H], [i * 84 - 40, H]);
    k.box(96, 44, 448, 276, '#2a1c14').box(106, 38, 212, 272, '#f2dfaa').box(322, 38, 212, 272, '#f2dfaa').box(316, 38, 8, 272, '#c08e56');
    k.text('April 7, 1867', 212, 72, 17, '#4a3020', 'center', 'Georgia, serif');
    for (let i = 0; i < 6; i++) k.box(130, 96 + i * 18, i === 5 ? 90 : 162, 2, '#96693e');
    for (let i = 0; i < 8; i++) { const y = 74 + i * 28; k.box(344, y, 96 + (i * 23) % 40, 3, '#6e4a2e'); if (i) k.line(502, y - 7, 514, y + 5, '#4a3020', 3).line(514, y - 7, 502, y + 5, '#4a3020', 3); else k.line(490, y + 2, 520, y - 4, '#4a3020', 2); }
    const y = 80 + Math.min(7, t * 0.5) * 28;
    k.poly('#d8d2c4', [410, 420 + y * 0.2], [500, 420], [470, y + 70], [414, y + 78]).poly('#5c3a2c', [396, y + 34], [446, y + 28], [472, y + 92], [412, y + 98]).line(404, y + 44, 392, y + 8, '#5c3a2c', 13).oval(391, y + 7, 6, 7, '#5c3a2c');
  },
  // The rail, and what he leans on it.
  trial_cane(k, t) {
    k.box(0, 0, W, H, '#d8d2c4');
    for (let i = 0; i < 6; i++) k.box(0, 60 * i, W, 5, '#fff4d6').box(0, 60 * i + 52, W, 8, '#a39f96');
    k.line(120, 40, 640, 250, '#3b3b3f', 16).line(120, 36, 640, 246, '#6b6a68', 4);
    for (const [x, y] of [[190, 70], [400, 154], [590, 230]]) k.box(x, y, 12, H - y, '#3b3b3f');
    const p = Math.min(1, t / 1.1);
    const x = 250 + (1 - p) * 60;
    k.line(x, 80, 300, 352, '#2a1c14', 13).line(x - 3, 84, 296, 350, '#4a3020', 3);
    k.poly('#14232a', [x - 67, 82], [x - 60, 55], [x - 9, 49], [x + 30, 43], [x + 35, 78], [x + 9, 95], [x - 21, 89]);
    k.poly('#d8d2c4', [x - 62, 78], [x - 56, 60], [x - 8, 54], [x + 26, 48], [x + 30, 76], [x + 8, 90], [x - 20, 84]).poly('#a39f96', [x - 62, 78], [x - 20, 84], [x + 8, 90], [x + 6, 80], [x - 20, 74], [x - 58, 70]).box(x - 60, 76, 4, 6, '#fff4d6').box(x - 48, 78, 4, 6, '#fff4d6').box(x - 36, 80, 4, 6, '#fff4d6');
    k.oval(x - 2, 62, 7, 6, '#6b6a68').oval(x - 2, 62, 4, 4, '#c4472e');
    if (t < 1.6) k.line(x + 24, 60, x + 130 + t * 70, 20, '#fff4d6', 34).oval(x + 22 + Math.max(0, t - 1) * 60, 60, 16, 13, '#e8b088');
  },
  // Down the courthouse steps, on both of his legs.
  trial_walk(k, t) {
    courthouse(k, W, 320);
    const p = Math.min(1.8, t / 3.4); // and out of the picture
    k.line(418, 200, 424, 244, '#2a1c14', 4).box(411, 196, 11, 6, '#d8d2c4');
    linen(k, 372 - p * 250, 236 + Math.min(1, p * 1.7) * 60 - Math.abs(Math.sin(t * 8)) * 4, 0.8 + p * 0.45, t * 8, false);
    k.box(40, 262, 22, 40, '#3f6b4f').oval(50, 252, 9, 11, '#e0b97e').line(56, 272, 92, 268, '#3f6b4f', 8).oval(94, 268, 5, 5, '#e0b97e'); // an arm, held out
    backs(k, 334, 11, 0.9);
  },
};
