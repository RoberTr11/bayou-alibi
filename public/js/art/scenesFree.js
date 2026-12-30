// Placeholder paintings: Free Hope, on the Low Ground. And Saturday: the courthouse steps, the tug, Freedmen's Bar.
import { rng } from './kit.js';
import { lady } from './scenesDark.js';
import { golf_cart } from './scenesProps.js';

const notice = (k, x, y) => k.box(x, y, 12, 15, '#fff4d6').box(x + 2, y + 3, 8, 2, '#c4472e').box(x + 2, y + 7, 8, 1, '#6b6a68').box(x + 2, y + 10, 6, 1, '#6b6a68').box(x - 1, y - 1, 4, 2, '#a39f96').box(x + 9, y - 1, 4, 2, '#a39f96');

function house(k, x, w, wall, shade, door, roof) {
  k.box(x + 6, 176, w - 12, 78, wall);
  for (let y = 184; y < 250; y += 9) k.box(x + 6, y, w - 12, 1, shade);
  k.poly(roof, [x - 4, 180], [x + 16, 148], [x + w - 16, 148], [x + w + 4, 180]).box(x - 4, 178, w + 8, 4, '#4a3020');
  k.box(x + 14, 196, 24, 28, '#fff4d6').box(x + 16, 198, 20, 24, '#2f4a7a').box(x + 25, 198, 2, 24, '#fff4d6');
  k.box(x + w - 48, 192, 26, 60, '#fff4d6').box(x + w - 46, 194, 22, 58, door).box(x + w - 28, 224, 2, 3, '#c9a24b');
  notice(k, x + w - 41, 202);
  k.box(x, 250, w, 6, '#96693e').box(x, 256, w, 6, '#4a3020');
  for (const p of [x + 2, x + w - 6]) k.box(p, 180, 4, 72, '#fff4d6');
}

export function free_hope(k, w) {
  const r = rng(67);
  k.fade(0, 0, w, 236, '#5a7fae', '#93b5d1', '#f2dfaa');
  for (const [x, y, s] of [[250, 44, 1.2], [720, 64, 1], [1080, 38, 1.4]]) k.oval(x, y, 56 * s, 10 * s, '#fff4d6').oval(x - 22 * s, y - 8 * s, 30 * s, 10 * s, '#fff4d6');
  k.box(1236, 92, 10, 130, '#a39f96').box(1254, 112, 8, 110, '#a39f96').oval(1241, 86, 5, 9, '#e8795a').oval(1241, 82, 2, 5, '#f2dfaa');
  k.trees(0, w, 244, 82, '#5f8f5e', 41).trees(0, w, 248, 46, '#3f6b4f', 19);
  k.box(0, 236, w, 26, '#5f8f5e').ground(0, 254, w, 106, '#8fb27a', '#5f8f5e', '#c3d19a', 23);
  // one swept dirt road, past everybody
  k.poly('#c08e56', [0, 292], [w, 284], [w, 326], [0, 340]);
  for (let i = 0; i < 260; i++) k.box(r() * w, 294 + r() * 30, 3 + r() * 6, 1, i % 2 ? '#96693e' : '#e0b97e');
  // the school: a gap in the sign, painted boards on the windows
  k.poly('#6b6a68', [50, 180], [84, 142], [236, 142], [270, 180]).box(60, 178, 200, 80, '#c08e56');
  for (let y = 186; y < 256; y += 8) k.box(60, y, 200, 1, '#96693e');
  k.box(52, 177, 216, 4, '#4a3020').box(86, 184, 148, 14, '#fff4d6').text('FREE HOPE', 91, 195, 10, '#2a1c14').text('SCHOOL', 229, 195, 10, '#2a1c14', 'right').box(151, 186, 37, 10, '#f2dfaa');
  for (const x of [72, 104, 192, 224]) { k.box(x, 206, 26, 34, '#fff4d6'); for (let i = 0; i < 4; i++) k.box(x + 2, 208 + i * 8, 22, 7, '#5f8f5e'); }
  k.box(144, 202, 34, 56, '#fff4d6').box(147, 205, 28, 53, '#4a3020').box(170, 230, 2, 4, '#c9a24b').box(138, 256, 46, 6, '#a39f96');
  // the church, and a steeple built around the bell
  k.box(424, 58, 42, 66, '#fff4d6').box(430, 74, 30, 42, '#14232a').poly('#2b4a45', [418, 60], [445, 14], [472, 60]).box(443, 2, 4, 18, '#c9a24b').box(438, 7, 14, 3, '#c9a24b');
  k.box(428, 76, 34, 4, '#6e4a2e').poly('#3b3b3f', [435, 104], [438, 82], [452, 82], [455, 104]).box(432, 103, 26, 4, '#6b6a68').oval(445, 109, 3, 3, '#6b6a68');
  k.poly('#2b4a45', [320, 176], [445, 112], [570, 176]).poly('#fff4d6', [344, 174], [445, 122], [546, 174]).box(330, 174, 230, 82, '#fff4d6');
  for (let y = 182; y < 254; y += 8) k.box(330, y, 230, 1, '#d8d2c4');
  for (const x of [350, 384, 480, 514]) k.box(x, 194, 22, 44, '#5f8f5e').box(x + 2, 198, 18, 38, '#2f4a7a').box(x + 2, 198, 18, 9, '#c9a24b').box(x + 10, 198, 2, 38, '#fff4d6').box(x + 2, 217, 18, 2, '#fff4d6');
  k.box(424, 196, 42, 60, '#d8d2c4').box(428, 200, 34, 56, '#3f6b4f').box(444, 200, 2, 56, '#1f3a3f').box(455, 228, 3, 4, '#c9a24b');
  notice(k, 430, 208);
  k.box(372, 154, 146, 16, '#2a1c14').box(373, 155, 144, 14, '#fff4d6').text('FREE HOPE A.M.E.', 445, 166, 11, '#2a1c14', 'center', 'Georgia, serif').box(330, 254, 230, 8, '#8f2f27').box(414, 256, 62, 5, '#a39f96').box(408, 261, 74, 5, '#d8d2c4');
  k.box(528, 242, 30, 20, '#d8d2c4').box(552, 242, 6, 20, '#0b1214').box(546, 242, 6, 20, '#3b3b3f').box(532, 246, 11, 1, '#3b3b3f').box(532, 251, 11, 1, '#3b3b3f').box(532, 256, 11, 1, '#3b3b3f');
  // her car, trunk this way; the fryer; a door on two sawhorses
  k.oval(606, 262, 34, 3, '#3f6b4f').box(574, 236, 64, 20, '#5a7fae').poly('#5a7fae', [582, 236], [588, 220], [624, 220], [630, 236]).poly('#14232a', [586, 234], [591, 223], [621, 223], [626, 234]).box(574, 246, 64, 2, '#d8d2c4').box(577, 240, 9, 5, '#c4472e').box(626, 240, 9, 5, '#c4472e').box(597, 249, 18, 6, '#fff4d6').box(578, 256, 10, 7, '#0b1214').box(624, 256, 10, 7, '#0b1214');
  k.box(736, 226, 28, 26, '#3b3b3f').box(736, 226, 28, 3, '#a39f96').box(740, 223, 20, 3, '#c9a24b').box(738, 252, 24, 8, '#0b1214').glow(750, 254, 14, '#e8795a', 0.7);
  k.box(646, 238, 82, 5, '#3f6b4f').box(652, 238, 3, 2, '#c9a24b').box(668, 238, 3, 2, '#c9a24b').line(654, 243, 648, 264, '#96693e', 3).line(656, 243, 664, 264, '#96693e', 3).line(716, 243, 710, 264, '#96693e', 3).line(718, 243, 726, 264, '#96693e', 3);
  for (let i = 0; i < 5; i++) k.box(662 + i * 13, 232, 11, 6, '#fff4d6').box(662 + i * 13, 228, 11, 4, '#d8d2c4').box(665 + i * 13, 232, 5, 2, '#c08e56');
  k.box(648, 228, 9, 10, '#8f2f27').box(648, 231, 9, 3, '#fff4d6');
  // houses: Trey's auntie's, and the one with the porch
  house(k, 782, 126, '#c9a24b', '#c08e56', '#2f4a7a', '#6b6a68');
  for (const x of [800, 808, 814]) k.oval(x, 222, 3, 3, x === 808 ? '#5f8f5e' : '#c4472e');
  house(k, 944, 140, '#93b5d1', '#5a7fae', '#8f2f27', '#6e4a2e');
  const skin = ['#5c3a2c', '#6e4a2e', '#4a3020', '#6e4a2e'];
  ['#e0527a', '#fff4d6', '#c3d19a', '#e0b97e'].forEach((c, i) => {
    const x = 958 + i * 19;
    k.box(x - 2, 220, 17, 30, '#96693e').box(x, 220, 13, 17, c).box(x, 236, 14, 8, i === 1 ? '#3b3b3f' : c).box(x + 1, 244, 4, 8, skin[i]).box(x + 8, 244, 4, 8, skin[i]).oval(x + 6, 213, 5, 6, skin[i]).box(x + 1, 205, 11, 5, i ? '#3b3b3f' : '#d8d2c4');
  });
  k.box(996, 234, 12, 4, '#fff4d6').box(998, 232, 8, 2, '#5f8f5e');
  k.box(1058, 236, 13, 15, '#c4472e').box(1058, 250, 20, 6, '#2f4a7a').box(1072, 255, 6, 8, '#2f4a7a').oval(1065, 229, 5, 6, '#5c3a2c').box(1060, 221, 11, 4, '#0b1214');
  // mailboxes, and the beans
  k.box(1108, 236, 4, 28, '#6e4a2e').box(1162, 236, 4, 28, '#6e4a2e').box(1102, 234, 70, 4, '#96693e');
  ['#a39f96', '#c4472e', '#a39f96', '#5a7fae'].forEach((c, i) => k.box(1105 + i * 17, 222, 14, 12, c).box(1105 + i * 17, 220, 12, 3, c).box(1107 + i * 17, 227, 9, 2, '#fff4d6').box(1118 + i * 17, 218, 1, 6, '#c4472e'));
  for (let i = 0; i < 8; i++) { const x = 1186 + i * 11; k.box(x, 226, 2, 36, '#96693e'); for (let j = 0; j < 4; j++) k.oval(x + (j % 2 ? 4 : -2), 232 + j * 8, 4, 3, j % 2 ? '#3f6b4f' : '#5f8f5e'); }
  k.box(1217, 214, 5, 48, '#f2dfaa').box(1207, 218, 25, 9, '#fff4d6').box(1210, 222, 19, 1, '#3b3b3f').line(1220, 215, 1234, 211, '#e8795a', 3).line(1220, 216, 1231, 220, '#e8795a', 2);
}

const SKIN = ['#5c3a2c', '#6e4a2e', '#4a3020', '#e8b088', '#c28a68', '#e0b97e'];
const head = (k, x, y, skin, wear, hat) => k.box(x - 7, y + 6, 15, 24, wear).oval(x, y, 5, 6, skin).box(x - 5, y - 7, 10, 4, hat);

/** The front of the courthouse: six steps, four columns, a clock. Film cards use it too. */
export function courthouse(k, w, cx) {
  k.fade(0, 0, w, 236, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, w, 244, 74, '#5f8f5e', 13).trees(0, w, 248, 44, '#3f6b4f', 29);
  k.box(0, 240, w, 20, '#5f8f5e').ground(0, 256, w, 104, '#8fb27a', '#5f8f5e', '#c3d19a', 17);
  k.box(cx - 190, 104, 380, 126, '#d8d2c4').poly('#a39f96', [cx - 206, 108], [cx, 34], [cx + 206, 108]).poly('#d8d2c4', [cx - 176, 103], [cx, 41], [cx + 176, 103]).box(cx - 206, 106, 412, 7, '#a39f96');
  k.oval(cx, 80, 21, 21, '#6b6a68').oval(cx, 80, 18, 18, '#fff4d6').line(cx, 80, cx - 13, 85, '#0b1214', 2).line(cx, 80, cx - 7, 74, '#0b1214', 3);
  k.text('ST. JUDE PARISH', cx, 133, 11, '#3b3b3f', 'center', 'Georgia, serif');
  for (const x of [cx - 150, cx + 112]) k.box(x, 146, 38, 62, '#fff4d6').box(x + 3, 149, 32, 56, '#2f4a7a').box(x + 18, 149, 2, 56, '#fff4d6').box(x + 3, 176, 32, 2, '#fff4d6');
  k.box(cx - 36, 140, 72, 90, '#fff4d6').box(cx - 32, 144, 64, 86, '#4a3020').box(cx - 1, 144, 2, 86, '#2a1c14').box(cx - 7, 188, 3, 5, '#c9a24b').box(cx + 4, 188, 3, 5, '#c9a24b');
  for (const x of [cx - 182, cx - 78, cx + 62, cx + 166]) k.box(x, 113, 16, 117, '#fff4d6').box(x + 12, 113, 4, 117, '#a39f96').box(x - 3, 111, 22, 5, '#fff4d6').box(x - 3, 225, 22, 5, '#fff4d6');
  for (let i = 0; i < 6; i++) k.box(cx - 196 - i * 10, 230 + i * 9, 392 + i * 20, 9, i % 2 ? '#d8d2c4' : '#fff4d6').box(cx - 196 - i * 10, 238 + i * 9, 392 + i * 20, 1, '#a39f96');
  for (let i = 0; i < 12; i++) k.oval(cx - 176 + i * 32, 116, 16, 9, i % 2 ? '#fff4d6' : (i % 4 ? '#c4472e' : '#2f4a7a'));
  // the rail, down one side
  k.line(cx + 60, 196, cx + 118, 252, '#3b3b3f', 3);
  for (const [x, y] of [[62, 198], [89, 224], [116, 250]]) k.box(cx + x, y, 3, 32, '#3b3b3f');
}

export function courthouse_steps(k, w) {
  courthouse(k, w, 480);
  k.poly('#c08e56', [404, 284], [560, 284], [640, 360], [320, 360]);
  // folding chairs, all taken; and the Low Ground, standing
  const wear = ['#2f4a7a', '#5a1f1f', '#fff4d6', '#e0527a', '#6b6a68', '#c9a24b', '#93b5d1', '#8f2f27'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
    const x = 42 + i * 26 + (r % 2) * 9; const y = 186 + r * 24;
    k.box(x - 9, y + 16, 19, 17, '#3b3b3f'); head(k, x, y, SKIN[(i * 5 + r * 2) % 6], wear[(i * 3 + r) % 8], ['#fff4d6', '#4a3020', '#a39f96', '#0b1214'][(i + r) % 4]); k.box(x - 9, y + 31, 2, 9, '#3b3b3f').box(x + 8, y + 31, 2, 9, '#3b3b3f');
  }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
    const x = 716 + i * 27 + (r % 2) * 10; const y = 172 + r * 20;
    k.box(x - 6, y + 28, 5, 22, '#2a1c14').box(x + 2, y + 28, 5, 22, '#2a1c14'); head(k, x, y, SKIN[(i + r) % 3], ['#0b1214', '#fff4d6', '#1d2a4a', '#3b3b3f', '#d8d2c4'][(i * 2 + r) % 5], ['#0b1214', '#a39f96', '#fff4d6'][(i + r * 2) % 3]);
  }
  head(k, 750, 212, '#6e4a2e', '#c9a24b', '#3b3b3f');
  for (let i = 0; i < 4; i++) k.box(740 + i * 40, 248, 18, 3, '#3b3b3f').box(740 + i * 40, 234, 2, 28, '#3b3b3f').box(756 + i * 40, 248, 2, 14, '#3b3b3f'); // chairs, and nobody in them
}

export function steps_mic(k, open) {
  if (!open) return;
  k.box(11, 12, 3, 58, '#a39f96').box(3, 69, 18, 4, '#3b3b3f').line(12, 12, 6, 7, '#a39f96', 2).oval(5, 6, 4, 4, '#14232a').box(9, 30, 7, 5, '#f2dfaa');
}

/** What he left on the rail. Both eyes are in it if somebody put one back; from here you cannot tell. */
export function left_cane(k, open) {
  if (!open) return;
  k.line(8, 8, 16, 65, '#2a1c14', 4).box(2, 3, 13, 7, '#d8d2c4').box(12, 5, 5, 3, '#d8d2c4').box(5, 4, 2, 2, '#c4472e');
}

/** On the deck of the Dolores Ann, once the fog is off the river. */
export function dolores_ann(k, w) {
  k.fade(0, 0, w, 200, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, w, 196, 58, '#5f8f5e', 37).fade(0, 190, w, 90, '#5a7fae', '#2f4a7a');
  const r = rng(29);
  for (let i = 0; i < 70; i++) k.box(r() * w, 196 + r() * 70, 8 + r() * 24, 1, i % 4 ? '#93b5d1' : '#fff4d6');
  k.poly('#e0b97e', [330, 212], [420, 198], [640, 196], [640, 222], [430, 224]);
  lady(k, 392, 146, 0.8);
  // the wheelhouse, a light on its roof, the radio by the door
  k.box(74, 128, 150, 140, '#fff4d6').box(66, 122, 166, 8, '#c4472e').box(74, 180, 150, 4, '#d8d2c4').box(86, 138, 52, 34, '#6b6a68').box(89, 141, 46, 28, '#93b5d1').box(148, 138, 64, 130, '#8f2f27').box(154, 144, 52, 34, '#93b5d1').box(200, 206, 4, 8, '#c9a24b');
  k.oval(110, 224, 21, 21, '#4a3020').oval(110, 224, 15, 15, '#fff4d6').line(92, 224, 128, 224, '#4a3020', 4).line(110, 206, 110, 242, '#4a3020', 4);
  k.box(149, 108, 5, 16, '#6b6a68').box(134, 88, 34, 24, '#6b6a68').oval(168, 100, 5, 12, '#f2dfaa');
  k.box(236, 198, 30, 30, '#3b3b3f').box(240, 203, 22, 9, '#f2dfaa').oval(245, 220, 3, 3, '#a39f96').oval(257, 220, 3, 3, '#a39f96').line(262, 226, 272, 250, '#14232a', 2).box(246, 228, 8, 40, '#6b6a68');
  // deck, and a red rail all the way round
  k.planks(0, 268, w, 92, '#a39f96', '#6b6a68', 12).box(0, 262, w, 8, '#c4472e').box(0, 270, w, 3, '#8f2f27');
  for (let x = 290; x < w; x += 58) k.box(x, 232, 5, 34, '#c4472e');
  k.box(286, 230, w - 286, 5, '#c4472e').box(286, 247, w - 286, 3, '#c4472e');
  k.oval(556, 292, 26, 7, '#e0b97e').oval(556, 288, 26, 7, '#c08e56').oval(556, 288, 13, 3, '#6b6a68');
}

/** The parish cruiser, side on, facing left. Film cards use it too. */
export function cruiser(k, x, y, s = 1) {
  const B = (a, b, w, h, c) => k.box(x + a * s, y + b * s, w * s, h * s, c);
  k.poly('#d8d2c4', [x + 30 * s, y + 20 * s], [x + 42 * s, y], [x + 90 * s, y], [x + 104 * s, y + 20 * s]).poly('#14232a', [x + 36 * s, y + 19 * s], [x + 45 * s, y + 4 * s], [x + 64 * s, y + 4 * s], [x + 64 * s, y + 19 * s]).poly('#14232a', [x + 68 * s, y + 19 * s], [x + 68 * s, y + 4 * s], [x + 87 * s, y + 4 * s], [x + 98 * s, y + 19 * s]);
  B(0, 19, 130, 22, '#d8d2c4'); B(0, 28, 130, 5, '#c9a24b'); B(34, 20, 32, 20, '#3b3b3f'); B(68, 20, 30, 20, '#3b3b3f'); B(0, 39, 130, 4, '#6b6a68'); B(0, 22, 5, 6, '#f2dfaa'); B(125, 22, 5, 7, '#c4472e');
  B(58, -5, 10, 5, '#c4472e'); B(68, -5, 10, 5, '#2f4a7a'); B(60, 24, 5, 2, '#d8d2c4'); B(92, 24, 5, 2, '#d8d2c4');
  for (const a of [24, 106]) k.oval(x + a * s, y + 42 * s, 11 * s, 11 * s, '#0b1214').oval(x + a * s, y + 42 * s, 5 * s, 5 * s, '#a39f96');
}

/** The sand, with the steamer up on it, a strip of water, and the bank. */
export function freedmens_bar(k, w) {
  k.fade(0, 0, w, 200, '#5a7fae', '#93b5d1', '#f2dfaa');
  for (const [x, y, s] of [[180, 50, 1.2], [690, 40, 1]]) k.oval(x, y, 60 * s, 9 * s, '#fff4d6').oval(x + 20 * s, y - 8 * s, 30 * s, 9 * s, '#fff4d6');
  k.trees(0, w, 206, 56, '#5f8f5e', 37).fade(0, 200, w, 160, '#5a7fae', '#2f4a7a');
  const r = rng(53);
  for (let i = 0; i < 90; i++) k.box(r() * w, 206 + r() * 150, 8 + r() * 26, 1, i % 4 ? '#93b5d1' : '#fff4d6');
  // the bank and the levee
  k.poly('#5f8f5e', [690, 212], [w, 200], [w, 262], [690, 262]).poly('#c08e56', [690, 210], [w, 198], [w, 206], [690, 217]).poly('#8fb27a', [712, 262], [w, 250], [w, 360], [736, 360], [716, 310]).poly('#96693e', [706, 262], [716, 262], [722, 310], [742, 360], [730, 360], [710, 310]);
  for (let i = 0; i < 80; i++) k.box(746 + r() * 210, 264 + r() * 92, 2, 4, i % 2 ? '#5f8f5e' : '#c3d19a');
  k.box(894, 300, 22, 14, '#6e4a2e').oval(905, 300, 11, 4, '#c08e56');
  cruiser(k, 806, 216);
  // the sand: flat color in bands, or the palette turns it green
  k.poly('#c08e56', [70, 300], [130, 262], [360, 246], [600, 254], [648, 290], [642, 340], [600, 360], [84, 360]).poly('#e0b97e', [84, 302], [140, 266], [360, 251], [590, 259], [634, 292], [628, 338], [590, 360], [98, 360]).poly('#f2dfaa', [150, 300], [260, 284], [480, 282], [590, 298], [520, 312], [250, 314]);
  for (let i = 0; i < 150; i++) k.box(120 + r() * 480, 272 + r() * 84, 5 + r() * 16, 1, i % 3 ? '#c08e56' : '#fff4d6');
  k.box(606, 218, 4, 74, '#6e4a2e').box(598, 218, 20, 12, '#fff4d6').box(601, 222, 14, 4, '#c4472e'); // the pole that tells you where it is
  // the steamer, up on it, and the front of her deck
  lady(k, 232, 160, 1.34);
  k.poly('#8f2f27', [140, 262], [250, 250], [250, 264], [160, 282]).planks(138, 250, 124, 10, '#c08e56', '#96693e', 4).box(138, 259, 124, 4, '#4a3020');
  for (const x of [142, 200, 256]) k.box(x, 222, 3, 30, '#fff4d6');
  k.box(142, 222, 117, 3, '#fff4d6');
  for (let i = 0; i < 26; i++) k.box(236 + i * 14 + r() * 8, 250 + r() * 7, 12, 5, i % 2 ? '#e0b97e' : '#c08e56'); // sand, up around her
  // the tug's nose
  k.poly('#8f2f27', [0, 236], [78, 224], [96, 222], [80, 280], [0, 286]).poly('#c4472e', [0, 236], [78, 224], [96, 222], [92, 238], [0, 250]).box(0, 276, 82, 5, '#14232a').box(0, 186, 34, 50, '#fff4d6').box(0, 180, 40, 7, '#c4472e').box(8, 194, 20, 16, '#93b5d1').box(16, 168, 18, 12, '#6b6a68').text('ANN', 60, 246, 11, '#fff4d6', 'center');
  for (const y of [254]) for (const x of [16, 46]) k.oval(x, y + 6, 8, 8, '#0b1214').oval(x, y + 6, 3, 3, '#3b3b3f');
}

/** The town, along the top of the levee. */
export function levee_crowd(k, open) {
  if (!open) return;
  const wear = ['#fff4d6', '#2f4a7a', '#5a1f1f', '#e0527a', '#0b1214', '#c9a24b', '#93b5d1', '#1d2a4a'];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 15; i++) {
    const x = 10 + i * 17 + row * 8; const y = 21 + row * 9 - i * 0.6;
    k.box(x - 4, y + 25, 3, 8, '#2a1c14').box(x + 2, y + 25, 3, 8, '#2a1c14'); head(k, x, y, SKIN[(i * 5 + row) % 6], wear[(i * 3 + row * 2) % 8], ['#fff4d6', '#0b1214', '#a39f96', '#4a3020'][(i + row) % 4]);
    if (i % 5 === 2 && row) k.box(x + 6, y + 12, 9, 2, '#3b3b3f').line(x + 7, y + 6, x + 14, y + 24, '#3b3b3f', 2);
  }
}

/** On the front of the deck, with his boots hanging over. */
export function pruitt_sits(k, open) {
  if (!open) return;
  k.poly('#3b3b3f', [16, 30], [36, 30], [39, 60], [14, 60]).box(13, 57, 27, 9, '#14232a').box(17, 64, 8, 18, '#14232a').box(30, 64, 8, 18, '#0b1214').box(15, 80, 12, 5, '#0b1214').box(29, 80, 12, 5, '#0b1214');
  k.oval(27, 19, 8, 10, '#c28a68').box(18, 9, 17, 5, '#2a1c14').box(30, 18, 2, 3, '#0b1214').line(34, 36, 44, 46, '#3b3b3f', 6).line(44, 46, 40, 28, '#c28a68', 4).box(38, 24, 8, 2, '#fff4d6').box(45, 24, 2, 2, '#e8795a').box(4, 58, 12, 5, '#3b3b3f');
  for (let i = 0; i < 5; i++) k.box(47 + (i % 2) * 2, 19 - i * 4, 2, 3, '#d8d2c4');
}

export function white_hat(k, open) {
  if (!open) return;
  k.oval(17, 12, 16, 4, '#93b5d1').oval(17, 10, 14, 4, '#fff4d6').box(10, 2, 14, 8, '#fff4d6').box(10, 7, 14, 3, '#8f2f27');
}

/** Sunset. Blue and coral blend to gray in this palette, so there is a seam between them, with cloud on it. */
export function sunset(k, w, h) {
  const seam = Math.round(h * 0.44);
  k.fade(0, 0, w, seam, '#1d2a4a', '#2f4a7a').fade(0, seam, w, h - seam, '#c4472e', '#e8795a', '#e0b97e', '#f2dfaa');
  for (let i = 0; i < w / 34; i++) { const x = (i * 131) % w; const y = seam + ((i * 17) % 23) - 13; k.box(x, y, 46 + (i * 29) % 60, 3 + (i % 3), y < seam ? '#8f2f27' : '#2f4a7a'); }
  return k;
}
export function general(k, x, y) {
  k.box(x - 56, y - 10, 112, 12, '#a39f96').box(x - 44, y - 74, 88, 64, '#d8d2c4').box(x - 48, y - 80, 96, 8, '#fff4d6').box(x + 30, y - 72, 14, 62, '#a39f96');
  for (let i = 0; i < 3; i++) k.box(x - 34, y - 58 + i * 13, 58 - i * 8, 4, '#c9a24b');
  k.box(x - 12, y - 118, 10, 38, '#3f6b4f').box(x + 3, y - 118, 10, 38, '#2b4a45').poly('#3f6b4f', [x - 17, y - 158], [x + 17, y - 158], [x + 14, y - 114], [x - 14, y - 114]).oval(x, y - 168, 8, 10, '#5f8f5e').box(x - 15, y - 178, 30, 4, '#2b4a45').box(x - 8, y - 184, 16, 7, '#2b4a45').line(x + 15, y - 152, x + 30, y - 128, '#3f6b4f', 7).line(x + 30, y - 134, x + 26, y - 88, '#8fb27a', 2);
}
export function founders_dusk(k, w) {
  sunset(k, w, 236).oval(716, 158, 34, 34, '#f2dfaa').oval(716, 158, 27, 27, '#fff4d6').trees(0, w, 242, 62, '#1f3a3f', 21);
  // the courthouse, dark against it
  k.box(610, 110, 200, 130, '#3b3b3f').poly('#3b3b3f', [598, 112], [710, 62], [822, 112]).oval(710, 94, 10, 10, '#f2dfaa');
  for (let i = 0; i < 5; i++) k.box(622 + i * 40, 124, 12, 112, '#6b6a68').box(638 + i * 40, 144, 14, 26, i % 2 ? '#f2dfaa' : '#c9a24b');
  k.box(0, 236, w, 40, '#3f6b4f').ground(0, 256, w, 104, '#5f8f5e', '#3f6b4f', '#8fb27a', 31).oak(128, 274, 1.5, '#4a3020', '#2b4a45', '#5f8f5e').box(98, 196, 40, 22, '#a39f96').box(101, 199, 34, 16, '#d8d2c4');
  // string lights, and everybody
  k.line(180, 128, 420, 150, '#2a1c14').line(536, 146, w, 116, '#2a1c14'); for (let i = 0; i < 28; i++) { const x = i < 11 ? 190 + i * 22 : 546 + (i - 11) * 24; k.oval(x, i < 11 ? 134 + i * 1.8 : 150 - (i - 11) * 1.7, 2, 3, '#fff4d6'); }
  const wear = ['#2f4a7a', '#5a1f1f', '#fff4d6', '#e0527a', '#c9a24b', '#93b5d1', '#0b1214', '#8f2f27'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) {
    const x = 204 + i * 32 + (r % 2) * 14; const y = 196 + r * 20; if (Math.abs(x - 480) < 62) continue;
    k.box(x - 9, y + 16, 19, 17, '#3b3b3f'); head(k, x, y, SKIN[(i * 5 + r * 3) % 6], wear[(i * 3 + r * 5) % 8], ['#fff4d6', '#0b1214', '#a39f96', '#4a3020'][(i + r) % 4]);
  }
  general(k, 480, 278);
}

/** He can drive it. His knees are the trouble. */
export function gideon_drives(k, open) {
  if (!open) return;
  k.ctx.save(); k.ctx.translate(4, 22); golf_cart(k, true); k.ctx.restore();
  k.poly('#5a7fae', [42, 38], [70, 38], [72, 60], [40, 60]).oval(54, 28, 10, 12, '#e0b97e').poly('#2a1c14', [44, 28], [45, 16], [55, 13], [65, 17], [66, 30], [61, 21], [48, 21]).box(47, 27, 2, 3, '#0b1214').box(46, 34, 7, 1, '#5a1f1f').poly('#3b3b3f', [28, 48], [42, 44], [46, 62], [30, 62]).line(46, 42, 34, 46, '#5a7fae', 6).oval(33, 46, 4, 4, '#e0b97e');
}

export function odile_plaque(k, open) {
  if (!open) return;
  k.box(0, 0, 40, 22, '#a39f96').box(3, 3, 34, 16, '#fff4d6').text('MAMSELLE', 20, 10, 6, '#0b1214', 'center').text('ODILE', 20, 17, 7, '#0b1214', 'center');
}

export function time_capsule(k, open) {
  if (!open) return;
  k.oval(15, 33, 14, 3, '#1f3a3f').box(3, 6, 24, 28, '#6b6a68').box(3, 6, 5, 28, '#a39f96').box(1, 3, 28, 5, '#a39f96').box(6, 15, 18, 9, '#fff4d6').text('2041', 15, 22, 7, '#0b1214', 'center');
}
