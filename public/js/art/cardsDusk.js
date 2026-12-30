// Film cards for Founders' Day at sunset (E3.13). cards.js hands them on. Placeholder until real art exists.
import { cruiser, sunset, general, gideon_drives } from './scenesFree.js';
import { cardsAfter } from './cardsAfter.js';

const W = 640;
const H = 360;
const SERIF = 'Georgia, serif';
const SKIN = ['#5c3a2c', '#e8b088', '#6e4a2e', '#c28a68', '#4a3020', '#e0b97e'];
const WEAR = ['#fff4d6', '#2f4a7a', '#5a1f1f', '#e0527a', '#0b1214', '#c9a24b', '#93b5d1'];
const HATS = ['#fff4d6', '#0b1214', '#a39f96', '#4a3020'];

const person = (k, x, y, s, skin, wear, hat) => k.box(x - 8 * s, y + 38 * s, 7 * s, 26 * s, '#2a1c14').box(x + 2 * s, y + 38 * s, 7 * s, 26 * s, '#2a1c14').box(x - 11 * s, y + 10 * s, 23 * s, 32 * s, wear).oval(x, y, 8 * s, 10 * s, skin).box(x - 9 * s, y - 11 * s, 18 * s, 6 * s, hat);
const crowd = (k, y, n, s, bob = 0) => { for (let i = 0; i < n; i++) person(k, (i + 0.5) * (W / n), y + ((i * 7) % 3) * 4 + Math.sin(bob + i) * (bob ? 2 : 0), s, SKIN[(i * 5) % 6], WEAR[(i * 3 + n) % 7], HATS[(i + n) % 4]); };
const lawn = (k) => k.box(0, 210, W, 150, '#3f6b4f').ground(0, 246, W, 114, '#5f8f5e', '#3f6b4f', '#8fb27a', 31);
const scaled = (k, x, y, s, fn) => { k.ctx.save(); k.ctx.translate(x, y); k.ctx.scale(s, s); fn(); k.ctx.restore(); };

// The grass next to her. It has somebody on it, or it doesn't.
function grass(k, t, cold) {
  sunset(k, W, 200).box(0, 190, W, 170, '#5f8f5e');
  for (let i = 0; i < 270; i++) { const x = (i * 197 + (i % 7) * 31) % W; const y = 192 + i * 0.6; const lean = Math.sin(t * 1.4 + x / 60) * 3; k.line(x, y + 9, x + lean, y, i % 3 ? '#8fb27a' : '#3f6b4f', 2); }
  if (cold) { for (let i = 0; i < 26; i++) { const a = i * 0.9; k.box(330 + Math.cos(a) * (20 + i * 3), 284 + Math.sin(a) * (6 + i), 5, 2, '#c3d19a'); } for (let i = 0; i < 6; i++) k.box(318 + i * 9 + Math.sin(t + i) * 5, 250 - ((t * 9 + i * 23) % 90), 3, 7, '#c3d19a'); }
  k.poly('#5a7fae', [54, 0], [196, 0], [212, 210], [40, 210]).box(86, 206, 28, 96, '#e0b97e').box(142, 206, 28, 96, '#e0b97e').poly('#14232a', [80, 300], [118, 300], [130, 322], [78, 322]).poly('#14232a', [138, 300], [174, 300], [188, 322], [136, 322]); // her good shoes
}

// Claire, from the waist up, with the box. `laugh` is 0 to 1.
function claire(k, laugh) {
  sunset(k, W, H).box(0, 300, W, 60, '#3f6b4f');
  const y = -laugh * 8;
  k.oval(320, 116 + y, 62, 66, '#4a3020').poly('#4a3020', [262, 110 + y], [378, 110 + y], [392, 216], [250, 216]).poly('#5a7fae', [214, H], [236, 222], [290, 196], [350, 196], [404, 222], [426, H]).box(304, 172, 32, 40, '#c28a68').oval(320, 124 + y, 43, 53, '#e0b97e').poly('#4a3020', [276, 112 + y], [282, 78 + y], [322, 66 + y], [360, 80 + y], [364, 112 + y], [340, 88 + y], [300, 90 + y]);
  for (const x of [300, 340]) { k.box(x - 15, 110 + y, 30, 2, '#0b1214').box(x - 15, 130 + y, 30, 2, '#0b1214').box(x - 15, 110 + y, 2, 22, '#0b1214').box(x + 13, 110 + y, 2, 22, '#0b1214'); if (laugh) k.line(x - 8, 122 + y, x, 116 + y, '#2a1c14', 3).line(x, 116 + y, x + 8, 122 + y, '#2a1c14', 3); else k.box(x - 3, 117 + y, 7, 8, '#2a1c14'); }
  if (laugh) k.oval(320, 154 + y, 17, 12, '#5a1f1f').box(306, 144 + y, 28, 5, '#fff4d6'); else k.box(308, 152, 24, 3, '#8f2f27').box(330, 150, 4, 3, '#8f2f27');
  box(k, 220, 268 + y / 2, 200);
  k.oval(222, 306 + y / 2, 17, 13, '#e0b97e').oval(420, 306 + y / 2, 17, 13, '#e0b97e');
}
function box(k, x, y, w) {
  for (let i = 0; i < 16; i++) k.box(x + 12 + i * (w - 24) / 16, y - 12 + (i % 3) * 3, (w - 24) / 16 - 1, 40, i % 4 ? '#fff4d6' : '#f2dfaa');
  k.box(x, y, w, w * 0.42, '#96693e').box(x, y, w, 6, '#6e4a2e');
}
// One index card, soft at the corners.
function index(k, back, ink) {
  k.box(0, 0, W, H, '#4a3020'); for (let i = 0; i < 12; i++) k.box(0, i * 32, W, 1, '#2a1c14');
  k.poly('#d8d2c4', [98, 74], [552, 62], [560, 300], [104, 312]).poly(back ? '#f2dfaa' : '#fff4d6', [100, 66], [106, 60], [542, 50], [550, 56], [556, 286], [550, 294], [112, 304], [104, 298]);
  if (!back) for (let i = 0; i < 7; i++) k.line(108, 116 + i * 26, 552, 106 + i * 26, i ? '#93b5d1' : '#c4472e');
  ink();
}

export const DUSK_CARDS = {
  dusk_road(k, t) {
    sunset(k, W, 170).box(0, 168, W, 192, '#5f8f5e').poly('#c08e56', [0, 252], [W, 220], [W, 300], [0, 340]);
    const x = (t * 7) % 40;
    for (let i = 0; i < 15; i++) { const px = 236 + i * 30 - x; const y = 168 - i * 1.6 + (i % 3) * 5; person(k, px, y, 1.1, SKIN[(i * 5) % 6], WEAR[(i * 3) % 7], HATS[i % 4]); if (i % 3 === 1) k.box(px + 12, y + 14, 18, 3, '#3b3b3f').line(px + 14, y + 4, px + 28, y + 38, '#3b3b3f', 2); }
    cruiser(k, 40, 224, 1.4);
  },
  dusk_cell(k, t) {
    k.box(0, 0, W, H, '#a39f96').box(0, 280, W, 80, '#6b6a68').box(300, 60, 300, 226, '#3b3b3f').box(306, 66, 288, 214, '#6b6a68').box(330, 210, 170, 12, '#4a3020').box(330, 196, 170, 14, '#d8d2c4').box(334, 186, 46, 12, '#fff4d6');
    for (let x = 312; x < 596; x += 24) k.box(x, 60, 5, 226, '#0b1214');
    k.box(40, 216, 200, 10, '#6e4a2e').box(52, 226, 10, 80, '#4a3020').box(218, 226, 10, 80, '#4a3020').poly('#3b3b3f', [100, 120], [168, 120], [180, 216], [90, 216]).oval(134, 98, 18, 22, '#c28a68').box(116, 76, 38, 11, '#14232a').box(128, 204, 74, 12, '#fff4d6');
    const p = 150 + ((t * 18) % 44); k.line(p, 208, p + 12, 184, '#c9a24b', 4).oval(p + 10, 192, 9, 8, '#c28a68');
  },
  dusk_square(k, t) { sunset(k, W, 230).oval(520, 180, 34, 34, '#fff4d6').trees(0, W, 234, 54, '#1f3a3f', 21); lawn(k); crowd(k, 212, 16, 1.1); general(k, 320, 268); crowd(k, 268, 11, 1.4, t); },
  dusk_key(k, t) {
    sunset(k, W, 220); lawn(k); const p = Math.min(1, t / 1.4) * 40;
    k.poly('#96693e', [0, 150], [170 + p, 172], [170 + p, 236], [0, 262]).poly('#e0b97e', [166 + p, 176], [236 + p, 170], [252 + p, 190], [236 + p, 226], [166 + p, 232]);
    k.box(248 + p, 190, 34, 6, '#a39f96').box(272 + p, 196, 5, 8, '#a39f96').oval(232 + p, 214, 15, 15, '#c9a24b').oval(232 + p, 214, 4, 4, '#4a3020');
    k.poly('#5a7fae', [W, 110], [500, 150], [500, 268], [W, 300]).poly('#e0b97e', [506, 158], [400, 168], [356, 194], [362, 246], [410, 266], [506, 260]).line(372, 196, 410, 214, '#c28a68', 3).line(366, 222, 408, 232, '#c28a68', 3);
  },
  dusk_parade(k, t) {
    sunset(k, W, 210); lawn(k); crowd(k, 176, 17, 0.9); k.box(0, 262, W, 98, '#c08e56');
    for (let i = 0; i < 9; i++) { const x = 330 + i * 40; const y = 214 + Math.sin(t * 5 + i) * 3; person(k, x, y, 1.3, SKIN[(i * 5) % 6], i % 3 ? '#8f2f27' : WEAR[i % 7], i % 3 ? '#fff4d6' : HATS[i % 4]); if (i % 3 === 1) k.oval(x - 16, y + 18, 11, 11, '#c9a24b').oval(x - 16, y + 18, 5, 5, '#4a3020'); }
    scaled(k, 130, 166 + Math.sin(t * 3), 1.8, () => gideon_drives(k, true));
    k.oval(72, 306, 8, 8, '#0b1214').oval(104, 306, 8, 8, '#0b1214').box(60, 270, 54, 28, '#93b5d1').oval(84, 262, 10, 11, '#e8b088').poly('#c9a24b', [74, 254], [74, 242], [80, 249], [84, 240], [88, 249], [94, 242], [94, 254]);
  },
  dusk_ribbons(k, t) {
    sunset(k, W, 220); lawn(k); crowd(k, 216, 14, 1.3);
    k.poly('#c08e56', [180, H], [196, 196], [272, 164], [368, 164], [444, 196], [460, H]).poly('#e0b97e', [290, 164], [320, 206], [350, 164]).box(298, 138, 44, 34, '#5c3a2c').oval(320, 100, 44, 54, '#5c3a2c').poly('#6b6a68', [276, 92], [280, 54], [320, 42], [360, 54], [364, 92], [346, 66], [294, 66]).box(300, 96, 9, 7, '#0b1214').box(332, 96, 9, 7, '#0b1214').box(304, 130, 32, 4, '#2a1c14');
    const c = ['#c4472e', '#fff4d6', '#2f4a7a', '#c9a24b', '#5f8f5e', '#c4472e', '#5a7fae', '#e0527a']; const glint = Math.floor(t * 2) % 8;
    for (let i = 0; i < 8; i++) k.box(356 + (i % 4) * 18, 226 + (i > 3) * 14, 17, 12, c[i]).box(361 + (i % 4) * 18, 226 + (i > 3) * 14, 3, 12, i === glint ? '#fff4d6' : c[(i + 3) % 8]);
  },
  dusk_box(k) {
    sunset(k, W, 220); lawn(k); k.box(190, 262, 260, 10, '#3b3b3f').box(204, 272, 8, 88, '#3b3b3f').box(430, 272, 8, 88, '#3b3b3f').box(206, 128, 228, 136, '#c08e56').box(206, 128, 228, 5, '#e0b97e').text('BUNTING', 320, 214, 38, '#0b1214', 'center');
    for (let i = 0; i < 7; i++) k.oval(228 + i * 30, 126, 19, 13, ['#c4472e', '#fff4d6', '#2f4a7a'][i % 3]);
  },
  dusk_book(k) {
    k.box(0, 0, W, H, '#3f6b4f').poly('#4a3020', [70, 40], [570, 40], [590, 336], [50, 336]).box(74, 48, 242, 276, '#f2dfaa').box(324, 48, 242, 276, '#f2dfaa').box(314, 48, 12, 276, '#c08e56').text('1841', 194, 96, 30, '#4a3020', 'center', SERIF);
    ['Mlle. Odile Fontenot.', 'One house, one oak.', 'Not for sale.'].forEach((s, i) => k.text(s, 96, 146 + i * 38, 18, '#2a1c14', 'left', SERIF)); for (let i = 0; i < 9; i++) k.box(344, 88 + i * 24, 130 + (i * 37) % 70, 2, '#96693e');
  },
  dusk_plaque(k, t) {
    k.box(0, 0, W, H, '#4a3020'); for (let i = 0; i < 46; i++) k.line((i * 53) % W, 0, (i * 53) % W + 14, H, i % 2 ? '#2a1c14' : '#6e4a2e', 4);
    k.box(118, 92, 404, 176, '#6b6a68').box(128, 102, 384, 156, '#d8d2c4'); const n = Math.floor(Math.min(14, t * 5)); const s = 'MAMSELLE ODILE'.slice(0, n);
    k.text(s.slice(0, 8), 320, 168, 52, '#0b1214', 'center').text(s.slice(9), 320, 232, 52, '#0b1214', 'center');
  },
  dusk_names(k) {
    sunset(k, W, 220); lawn(k); crowd(k, 178, 15, 1.1); k.poly('#d8d2c4', [226, H], [250, 236], [390, 236], [414, H]).box(304, 200, 32, 40, '#5c3a2c').oval(320, 170, 36, 44, '#5c3a2c').poly('#a39f96', [284, 166], [288, 134], [320, 122], [352, 134], [356, 166], [338, 144], [302, 144]).box(296, 164, 20, 14, '#2a1c14').box(324, 164, 20, 14, '#2a1c14').box(299, 167, 14, 8, '#f2dfaa').box(327, 167, 14, 8, '#f2dfaa');
    k.poly('#2a1c14', [232, 292], [320, 304], [408, 292], [416, 352], [320, H], [224, 352]).poly('#fff4d6', [242, 288], [318, 300], [318, 350], [236, 342]).poly('#fff4d6', [398, 288], [322, 300], [322, 350], [404, 342]); for (let i = 0; i < 4; i++) k.line(252, 300 + i * 10, 306, 308 + i * 10, '#6b6a68').line(334, 308 + i * 10, 388, 300 + i * 10, '#6b6a68');
  },
  dusk_mic(k) {
    sunset(k, W, 220); lawn(k); k.box(170, 96, 300, 130, '#3b3b3f').poly('#3b3b3f', [150, 98], [320, 34], [490, 98]).oval(320, 74, 13, 13, '#f2dfaa');
    for (let i = 0; i < 6; i++) k.box(184 + i * 52, 108, 14, 112, '#6b6a68').box(204 + i * 52, 128, 18, 36, i % 2 ? '#f2dfaa' : '#c9a24b');
    crowd(k, 206, 15, 1.1); k.box(317, 150, 6, 210, '#a39f96').oval(320, 138, 14, 18, '#14232a').box(306, 134, 28, 4, '#6b6a68');
  },
  dusk_shoebox(k) { sunset(k, W, 180).box(0, 180, W, 180, '#5a7fae'); box(k, 180, 150, 280); k.text('7', 260, 136, 20, '#2f4a7a').line(258, 129, 274, 129, '#2f4a7a', 2); k.poly('#e0b97e', [90, H], [140, 220], [186, 204], [204, 236], [170, H]).poly('#e0b97e', [550, H], [500, 220], [454, 204], [436, 236], [470, H]); },
  dusk_grass(k, t) { grass(k, t, true); },
  dusk_empty(k, t) { grass(k, t, false); },
  dusk_claire(k) { claire(k, 0); },
  dusk_laugh(k, t) { claire(k, t < 1 ? 0 : 0.8 + Math.sin(t * 9) * 0.2); },
  dusk_card(k) { index(k, false, () => k.text('Q.', 134, 158, 28, '#2f4a7a', 'left', SERIF).text('In what year was', 180, 158, 28, '#2f4a7a', 'left', SERIF).text("St. Jude's Bend founded?", 150, 210, 28, '#2f4a7a', 'left', SERIF)); },
  dusk_back(k) { index(k, true, () => k.text('Which one?', 326, 164, 38, '#6e4a2e', 'center', SERIF).text('There were two.', 326, 220, 38, '#6e4a2e', 'center', SERIF)); },
  dusk_capsule(k) {
    sunset(k, W, 220); lawn(k); k.oval(320, 332, 100, 14, '#2b4a45').box(236, 120, 168, 212, '#6b6a68').box(236, 120, 30, 212, '#a39f96').oval(320, 120, 84, 22, '#a39f96').oval(320, 120, 72, 16, '#0b1214').box(266, 200, 108, 54, '#fff4d6').text('OPEN IN', 320, 222, 15, '#0b1214', 'center').text('2041', 320, 245, 21, '#0b1214', 'center').poly('#fff4d6', [292, 74], [352, 66], [356, 104], [296, 112]);
  },
  dusk_down(k, t) { sunset(k, W, 240).oval(320, 190 + Math.min(60, t * 9), 40, 40, '#fff4d6').box(180, 150, 280, 90, '#14232a').poly('#14232a', [164, 152], [320, 92], [476, 152]).trees(0, W, 244, 50, '#14232a', 21).box(0, 238, W, 122, '#1f3a3f'); general(k, 110, 300); k.box(540, 208, 4, 90, '#a39f96').oval(542, 202, 7, 9, '#0b1214'); },
  ...cardsAfter({ W, H, SERIF, person, crowd, scaled, box }),
};
