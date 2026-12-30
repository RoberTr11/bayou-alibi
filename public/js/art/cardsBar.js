// Film cards for Freedmen's Bar (E3.12). cards.js hands them on. Placeholder until real art exists.
import { lady } from './scenesDark.js';
import { cruiser } from './scenesFree.js';
import { linen } from './cardsRun.js';

const W = 640;
const H = 360;
const TAN = '#96693e';
const SUM = [14, 62, 25, 70, 41, 90, 53]; // 355, and she carries a one. It has to add up: it's how he knows it's her

const sky = (k) => k.fade(0, 0, W, 200, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, W, 206, 60, '#5f8f5e', 37).box(0, 200, W, 160, '#5a7fae'); // flat, so what stands in it can be cut off at the knees
const ripple = (k, t, y, n) => { for (let i = 0; i < n; i++) k.box(((i * 97 + t * 8) % (W + 60)) - 40, y + ((i * 29) % (H - y)), 18 + (i % 5) * 9, 1, i % 4 ? '#93b5d1' : '#fff4d6'); };

// Sheriff Mouton from the knees up, or all of him.
function sheriff(k, x, y, s, reach = 0) {
  k.box(x - 12 * s, y - 34 * s, 10 * s, 34 * s, '#4a3020').box(x + 2 * s, y - 34 * s, 10 * s, 34 * s, '#4a3020').poly(TAN, [x - 17 * s, y - 72 * s], [x + 17 * s, y - 72 * s], [x + 15 * s, y - 32 * s], [x - 15 * s, y - 32 * s]).box(x - 15 * s, y - 36 * s, 30 * s, 4 * s, '#2a1c14');
  k.oval(x, y - 83 * s, 9 * s, 11 * s, '#e0b97e').box(x - 19 * s, y - 93 * s, 38 * s, 4 * s, '#4a3020').box(x - 10 * s, y - 104 * s, 20 * s, 12 * s, '#4a3020').box(x - 7 * s, y - 79 * s, 10 * s, 3 * s, '#a39f96').oval(x + 7 * s, y - 62 * s, 3 * s, 3 * s, '#f2dfaa');
  k.line(x + 14 * s, y - 68 * s, x + 18 * s, y - 40 * s, TAN, 8 * s).line(x - 14 * s, y - 68 * s, x - (18 + reach * 22) * s, y - (40 + reach * 12) * s, TAN, 8 * s);
}

// Lyle Pruitt, sitting down, seen from the bar. The other one is standing up behind him.
function deck(k, t, turning) {
  k.box(0, 0, W, H, '#d8d2c4');
  for (let i = 0; i < 5; i++) k.box(40 + i * 128, 24, 62, 120, '#fff4d6').box(45 + i * 128, 29, 52, 110, i === 3 ? '#f2dfaa' : '#2f4a7a').box(69 + i * 128, 29, 4, 110, '#fff4d6');
  k.box(0, 0, W, 12, '#8f2f27').box(0, 152, W, 5, '#a39f96');
  // the wheel, at the far end of her
  k.box(556, 60, 84, 200, '#5a1f1f'); const off = turning ? (t * 44) % 40 : 12;
  for (let i = -1; i < 6; i++) { const y = 60 + i * 40 + off; if (y > 58 && y < 252) k.box(556, y, 84, 8, '#c4472e'); }
  k.planks(0, 236, W, 40, '#c08e56', TAN, 4).box(0, 274, W, 86, '#8f2f27').box(0, 274, W, 6, '#4a3020');
  linen(k, 408, 246, 1.75, 0.15, false);
  k.poly('#3b3b3f', [196, 132], [258, 132], [268, 232], [186, 232]).box(184, 222, 88, 28, '#14232a').box(196, 246, 26, 66, '#14232a').box(236, 246, 26, 66, '#1f3a3f').box(190, 308, 36, 14, '#0b1214').box(232, 308, 36, 14, '#0b1214');
  k.oval(228, 100, 23, 28, '#c28a68').poly('#2a1c14', [203, 98], [204, 76], [222, 68], [246, 70], [252, 84], [226, 84], [212, 100]).box(234, 97, 5, 6, '#0b1214').box(232, 90, 12, 3, '#2a1c14').box(230, 114, 12, 2, '#5a1f1f');
  k.line(260, 146, 296, 196, '#3b3b3f', 18).line(296, 196, 286, 150, '#3b3b3f', 16).oval(284, 142, 9, 9, '#c28a68').box(290, 134, 22, 4, '#fff4d6').box(311, 134, 4, 4, Math.sin(t * 2) > 0 ? '#e8795a' : '#c4472e').box(146, 228, 34, 10, '#3b3b3f');
  for (let i = 0; i < 9; i++) k.box(312 + Math.sin(t * 1.3 + i * 0.7) * (turning ? i * 1.6 : i * 0.5), 126 - i * 12, 4, 9, i % 2 ? '#a39f96' : '#fff4d6');
}

// Two pairs of hands. One of them isn't steady.
function hands(k, t) {
  k.box(0, 0, W, H, '#5a7fae'); ripple(k, t, 20, 40);
  const j = Math.round(Math.sin(t * 13) * 2 + Math.sin(t * 21));
  k.poly('#fff4d6', [0, 96], [196, 134], [196, 214], [0, 232]).box(186, 134, 12, 80, '#d8d2c4').poly('#e8b088', [196, 142], [292, 150], [334, 168], [330, 196], [286, 208], [196, 206]).line(300, 176, 352, 178, '#e8b088', 12).line(292, 192, 344, 196, '#e8b088', 11);
  k.box(212, 146, 34, 3, '#c28a68').box(214, 200, 36, 3, '#c28a68');
  k.poly(TAN, [W, 60 + j], [452, 118 + j], [462, 190 + j], [W, 212 + j]).poly('#e0b97e', [458, 122 + j], [366, 122 + j], [316, 142 + j], [322, 160 + j], [372, 156 + j], [380, 186 + j], [460, 186 + j]);
  for (const x of [232, 262]) k.oval(x, 176, 9, 44, '#3b3b3f').oval(x, 176, 5, 38, '#e8b088');
  k.oval(330, 150 + j, 5, 5, '#a39f96').line(266, 136, 326, 148 + j, '#6b6a68', 5);
}

function bank(k, t) {
  sky(k); ripple(k, t, 226, 34);
  k.poly('#5f8f5e', [330, 214], [W, 190], [W, H], [392, H], [350, 290]).poly('#c08e56', [330, 212], [W, 188], [W, 198], [330, 220]).poly('#6e4a2e', [322, 214], [334, 214], [354, 290], [398, H], [380, H], [340, 290]);
}

export const BAR_CARDS = {
  bar_chart(k, t) {
    k.box(0, 0, W, H, '#4a3020').poly('#c08e56', [52, 34], [592, 22], [604, 328], [44, 338]).poly('#f2dfaa', [60, 40], [584, 30], [594, 320], [54, 330]);
    k.poly('#93b5d1', [56, 120], [200, 96], [380, 118], [590, 84], [592, 236], [400, 262], [220, 240], [54, 270]).line(56, 120, 200, 96, TAN, 2).line(200, 96, 380, 118, TAN, 2).line(380, 118, 590, 84, TAN, 2).line(54, 270, 220, 240, TAN, 2).line(220, 240, 400, 262, TAN, 2).line(400, 262, 592, 236, TAN, 2);
    k.oval(334, 180, 142, 32, TAN).oval(334, 180, 139, 29, '#e0b97e').text("FREEDMEN'S BAR", 334, 187, 21, '#2a1c14', 'center', 'Georgia, serif');
    for (let i = 0; i < 26; i++) { const x = 76 + (i * 83) % 500; const y = 130 + (i * 37) % 104; if (Math.abs(x - 334) > 158) k.text(String(4 + (i * 7) % 23), x, y, 9, '#2f4a7a'); }
    k.text('MISSISSIPPI RIVER COMMISSION', 82, 64, 11, '#4a3020', 'left', 'Georgia, serif').text('1931', 82, 80, 11, '#4a3020', 'left', 'Georgia, serif').text('ST. JUDE\'S BEND', 456, 300, 12, '#4a3020', 'center', 'Georgia, serif');
    for (let i = 0; i < 40; i++) { const a = i * 0.157; k.box(520 + Math.cos(a) * 32, 120 + Math.sin(a) * 27, 5, 4, '#c08e56'); }
    const y = Math.min(1, t / 1.2); k.poly('#e0b97e', [320, 380], [364, 380], [352, 232 + (1 - y) * 90], [338, 226 + (1 - y) * 90]); // somebody's finger
  },
  bar_deck(k, t) { deck(k, t, true); },
  bar_still(k, t) { deck(k, t, false); },
  bar_wade(k, t) {
    bank(k, t); lady(k, -170, 150, 1.2);
    const p = Math.min(1, t / 6); const x = 190 + p * 120;
    linen(k, x, 318, 1.15, t * 4, false);
    k.box(x - 34, 288, 68, 38, '#5a7fae').box(x - 26, 288, 52, 2, '#fff4d6').box(x - 64, 304, 30, 1, '#93b5d1');
    sheriff(k, 470, 296, 1);
  },
  bar_bank(k, t) {
    bank(k, t); cruiser(k, 500, 170, 1);
    linen(k, 270, 330, 1.35, 0.3, false); k.box(226, 294, 88, 48, '#5a7fae').box(238, 294, 64, 2, '#fff4d6');
    sheriff(k, 420, 322, 1.35);
  },
  bar_cuffs(k, t) { hands(k, t); },
  // The last door anybody holds for him.
  bar_door(k, t) {
    k.fade(0, 0, W, 130, '#5a7fae', '#93b5d1').box(0, 128, W, 232, '#5f8f5e').box(0, 122, W, 9, '#c08e56');
    const wear = ['#fff4d6', '#2f4a7a', '#5a1f1f', '#e0527a', '#0b1214', '#c9a24b', '#1d2a4a']; const skin = ['#5c3a2c', '#e8b088', '#6e4a2e', '#c28a68', '#4a3020', '#e0b97e'];
    for (let i = 0; i < 25; i++) { const x = 12 + i * 26; const y = 74 + (i % 3) * 5; k.box(x - 9, y + 11, 19, 40, wear[(i * 3) % 7]).oval(x, y, 7, 9, skin[(i * 5) % 6]).box(x - 11, y - 8, 22, 3, i % 3 ? '#fff4d6' : '#0b1214').box(x - 6, y - 14, 12, 7, i % 3 ? '#fff4d6' : '#0b1214'); }
    cruiser(k, 90, 176, 2.7);
    k.box(276, 232, 78, 56, '#0b1214').box(284, 262, 64, 24, '#5a1f1f').poly('#d8d2c4', [354, 230], [412, 214], [412, 300], [354, 290]).poly('#c9a24b', [354, 252], [412, 244], [412, 258], [354, 264]).poly('#14232a', [358, 226], [364, 188], [404, 176], [408, 212]);
    k.box(428, 266, 14, 70, '#2a1c14').box(446, 266, 14, 70, '#2a1c14').box(422, 190, 44, 80, '#3f6b4f').oval(444, 168, 15, 19, '#e0b97e').box(430, 148, 28, 9, '#4a3020').line(428, 202, 408, 226, '#3f6b4f', 13).oval(407, 228, 7, 7, '#e0b97e');
    k.box(500 + Math.sin(t) * 2, 316, 5, 9, '#c3d19a');
  },
  // Through the windshield: the front seat, all the way back.
  bar_seat(k, t) {
    k.fade(0, 0, W, 130, '#93b5d1', '#f2dfaa').box(0, 120, W, 240, '#d8d2c4').poly('#14232a', [70, 214], [124, 46], [516, 46], [570, 214]).box(0, 214, W, 8, '#a39f96').box(0, 300, W, 60, '#a39f96').box(282, 28, 38, 14, '#c4472e').box(320, 28, 38, 14, '#2f4a7a');
    for (let x = 190; x < 460; x += 12) k.box(x, 60, 1, 90, '#6b6a68');
    k.box(296, 104, 44, 60, '#fff4d6').oval(318, 88, 13, 16, '#e8b088').box(306, 72, 24, 7, '#d8d2c4'); // in the back, and no hat
    k.poly('#5a7fae', [366, 214], [380, 132], [520, 128], [552, 214]).oval(446, 98, 31, 36, '#e0b97e').poly('#2a1c14', [414, 98], [416, 66], [446, 56], [476, 66], [480, 92], [464, 76], [430, 78]).box(434, 96, 5, 6, '#0b1214').box(456, 96, 5, 6, '#0b1214').box(434, 116, 24, 3, '#5a1f1f').box(456, 119, 4, 4, '#c4472e');
    k.oval(178, 218, 50, 12, '#0b1214').oval(178, 220, 42, 9, '#14232a');
    const g = Math.sin(t * 2) * 3; k.line(520, 190, 584, 200, '#5a7fae', 26).oval(592, 194 + g, 13, 12, '#e0b97e').oval(596, 180 + g, 6, 6, '#c9a24b').oval(596, 180 + g, 3, 3, '#fff4d6');
  },
  bar_book(k, t) {
    k.box(0, 0, W, H, '#5f8f5e'); for (let i = 0; i < 90; i++) k.box((i * 71) % W, (i * 43) % H, 3, 8, i % 2 ? '#8fb27a' : '#3f6b4f');
    const p = Math.min(1, t / 1.4) * 46;
    k.poly('#8f2f27', [0, 180], [150 + p, 168], [150 + p, 232], [0, 262]).poly('#e0b97e', [146 + p, 176], [206 + p, 168], [226 + p, 190], [206 + p, 222], [146 + p, 226]);
    k.poly('#0b1214', [196 + p, 120], [342 + p, 108], [354 + p, 258], [206 + p, 270]).poly('#14232a', [204 + p, 128], [336 + p, 116], [346 + p, 250], [212 + p, 262]).poly('#f2dfaa', [206 + p, 270], [354 + p, 258], [355 + p, 266], [208 + p, 278]).poly('#c4472e', [264 + p, 114], [272 + p, 113], [282 + p, 264], [274 + p, 265]).text('1978', 304 + p, 176, 18, '#c9a24b', 'center', 'Georgia, serif');
    k.poly(TAN, [W, 160], [480, 176], [480, 244], [W, 270]).poly('#e0b97e', [484, 180], [430, 176], [404, 196], [408, 226], [436, 240], [484, 240]);
    k.oval(560, 320, 76, 18, '#4a3020').oval(560, 312, 40, 24, '#6e4a2e'); // his hat, in the other hand
  },
  bar_page(k, t) {
    k.box(0, 0, W, H, '#3b3b3f').oval(320, 330, 330, 250, '#0b1214').oval(320, 336, 300, 226, '#3b3b3f').box(110, 66, 420, 262, '#0b1214').box(120, 58, 196, 260, '#fff4d6').box(324, 58, 196, 260, '#fff4d6').box(314, 58, 12, 260, '#d8d2c4');
    k.text('JULY 17, 1978', 218, 84, 14, '#4a3020', 'center', 'Georgia, serif');
    for (let i = 0; i < 8; i++) { k.box(136, 100 + i * 25, 70 + (i * 19) % 40, 3, '#2f4a7a').text(String(12 + (i * 37) % 80), 300, 105 + i * 25, 11, '#2f4a7a', 'right').box(136, 110 + i * 25, 166, 1, '#d8d2c4'); if (i < 7) k.box(340, 100 + i * 25, 60 + (i * 23) % 50, 3, '#2f4a7a').text(String(SUM[i]), 504, 105 + i * 25, 11, '#2f4a7a', 'right'); }
    k.box(456, 268, 52, 2, '#2f4a7a').text('355', 504, 290, 15, '#2f4a7a', 'right').text('1', 474, 306, 9, '#c4472e', 'center'); // the one she carried
    const y = 96 + Math.min(1, t / 7) * 196;
    k.poly('#e0b97e', [600, 400], [650, 380], [540, y + 6], [518, y - 2], [512, y + 8], [526, y + 20]).poly(TAN, [586, 400], [680, 330], [680, 420]);
  },
};
