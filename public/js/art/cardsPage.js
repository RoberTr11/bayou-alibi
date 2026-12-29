// Film cards for the wrong apostrophe (E3.4). cards.js hands them on. Placeholder until real art exists.
import { rng } from './kit.js';

const W = 640;
const H = 360;
const SERIF = 'Georgia, serif';
const BUYERS = ['Isaac Moss', 'Celeste Batiste', 'Antoine Narcisse', 'Lucinda Carter', 'Ambrose Joseph', 'Viney Reed', 'Solomon Hill']; // as in docs/FACTS.md

function stone(k) {
  const r = rng(91);
  k.box(0, 0, W, H, '#d8d2c4');
  for (let i = 0; i < 420; i++) k.box(r() * W, r() * H, 1 + r() * 4, 1 + r() * 2, i % 3 ? '#a39f96' : '#fff4d6');
}

// A bronze letter: green in the cracks, a lit top edge.
const bronze = (k, s, x, y, size) => k.text(s, x + 3, y + 3, size, '#3f6b4f', 'left', SERIF).text(s, x - 2, y + 1, size, '#5f8f5e', 'left', SERIF).text(s, x, y, size, '#6e4a2e', 'left', SERIF);
const mark = (k, x, y, c) => k.oval(x, y, 11, 11, c).poly(c, [x + 11, y], [x - 7, y + 30], [x - 2, y + 6]);

export const PAGE_CARDS = {
  page_mark(k, t) {
    stone(k);
    bronze(k, 'NEVER FORGETS', 70, 92, 58);
    bronze(k, 'IT', 58, 222, 118);
    bronze(k, 'S', 234, 222, 118);
    bronze(k, 'OWN', 346, 222, 94);
    // the hole, then the apostrophe coming away from it
    const out = Math.max(0, Math.min(1, (t - 0.8) / 1.4));
    k.oval(214, 146, 9, 9, '#6b6a68').oval(214, 147, 7, 7, '#0b1214');
    if (out > 0) mark(k, 218 + out * 26, 152 + out * 70, '#6b6a68');
    mark(k, 214 + out * 26, 146 + out * 66, '#f2dfaa');
    mark(k, 215 + out * 26, 147 + out * 66, '#96693e');
    // chisel marks, four inches too low
    const r = rng(17);
    for (let i = 0; i < 26; i++) { const x = 90 + r() * 330; const y = 286 + r() * 66; k.line(x, y, x + 16 + r() * 14, y - 7, '#6b6a68', 3).line(x, y + 2, x + 15, y - 4, '#fff4d6', 1); }
  },

  page_names(k, t) {
    stone(k);
    const open = Math.min(1, 0.35 + t * 0.5);
    k.poly('#fff4d6', [96, 12], [548, 22], [540, 352], [88, 344]).poly('#d8d2c4', [96, 12], [548, 22], [546, 32], [98, 24]);
    const w = 380 * open;
    k.box(320 - w / 2 + 5, 27, w, 312, '#a39f96').box(320 - w / 2, 22, w, 312, '#f2dfaa');
    for (let i = 1; i < 4; i++) k.box(320 - w / 2 + (w * i) / 4, 22, 1, 312, '#c08e56').box(320 - w / 2, 22 + i * 78, w, 1, '#c08e56');
    if (open < 1) return;
    k.text('Act of Sale', 320, 54, 22, '#4a3020', 'center', SERIF).text('6 April 1867', 320, 78, 16, '#4a3020', 'center', SERIF);
    for (let i = 0; i < 3; i++) k.box(154, 92 + i * 9, 332 - (i === 2 ? 120 : 0), 1, '#96693e');
    k.text('Hester Washington', 170, 146, 22, '#2a1c14', 'left', '"Segoe Script", "Brush Script MT", "Snell Roundhand", Georgia, serif').box(166, 151, 232, 1, '#96693e');
    BUYERS.forEach((name, i) => { const y = 176 + i * 22; k.line(172, y - 10, 184, y, '#2a1c14', 2).line(184, y - 11, 171, y + 1, '#2a1c14', 2).text(name, 200, y, 14, '#6e4a2e', 'left', SERIF); });
  },
};
