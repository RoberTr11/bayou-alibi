// Placeholder paintings: the Dixie Drive-In and the Town Square.
import { rng } from './kit.js';

export function dixie_drive_in(k, w) {
  k.fade(0, 0, w, 250, '#1d2a4a', '#5a3a5a', '#c4472e', '#e8795a', '#f2dfaa');
  k.oval(150, 212, 30, 30, '#fff4d6').glow(150, 212, 120, '#fff4d6', 0.45);
  k.trees(0, w, 252, 58, '#2a1c2a', 3).trees(0, w, 256, 34, '#14232a', 8);
  k.ground(0, 250, w, 110, '#6e4a2e', '#4a3020', '#96693e', 4);
  // the screen, with a pickup-shaped hole
  for (const x of [352, 452, 552]) k.poly('#2a1c14', [x - 4, 254], [x - 2, 60], [x + 3, 60], [x + 5, 254]);
  k.box(328, 48, 256, 152, '#3b3b3f').box(332, 52, 248, 144, '#d8d2c4').box(332, 52, 248, 20, '#a39f96');
  for (let i = 1; i < 6; i++) k.box(332 + i * 41, 52, 1, 144, '#a39f96');
  k.poly('#5a3a5a', [430, 150], [436, 128], [452, 126], [460, 108], [486, 108], [492, 128], [522, 130], [524, 150], [514, 158], [500, 152], [456, 152], [444, 159]);
  k.moss(334, 194, 70, 22, '#3f6b4f', 4).moss(520, 194, 56, 30, '#3f6b4f', 9);
  k.text('DIXIE', 456, 44, 22, '#e0527a', 'center', 'Georgia, serif').glow(456, 36, 60, '#e0527a', 0.3);
  // snack bar shack: board, radio, toolbox
  k.box(66, 150, 252, 126, '#2b4a45').box(66, 150, 252, 8, '#3f6b4f');
  k.poly('#8f2f27', [54, 152], [72, 126], [314, 126], [330, 152]);
  for (let i = 0; i < 13; i++) k.poly(i % 2 ? '#d8d2c4' : '#c4472e', [58 + i * 21, 152], [58 + i * 21 + 21, 152], [58 + i * 21 + 19, 163], [58 + i * 21 + 2, 163]);
  k.text('SNACK BAR', 192, 145, 13, '#f2dfaa', 'center');
  k.box(88, 172, 92, 66, '#4a3020').box(92, 176, 84, 58, '#c08e56');
  const r = rng(12);
  for (const [x, y] of [[98, 182], [124, 186], [150, 180], [104, 208], [138, 210]]) k.box(x, y, 17, 13, '#fff4d6').box(x + 7, y - 1, 2, 2, '#c4472e').box(x + 3, y + 5, 10, 1, '#a39f96');
  k.line(108, 184, 132, 189, '#c4472e').line(132, 189, 146, 212, '#c4472e').line(158, 183, 112, 210, '#c4472e');
  k.box(188, 236, 128, 7, '#96693e').box(188, 243, 128, 33, '#1f3a3f');
  k.box(196, 210, 38, 26, '#3b3b3f').box(200, 214, 18, 10, '#c9a24b').box(222, 214, 7, 7, '#a39f96').line(230, 210, 236, 176, '#a39f96');
  k.box(262, 226, 44, 12, '#c4472e').box(262, 224, 44, 3, '#8f2f27').box(276, 219, 16, 5, '#6b6a68').box(308, 224, 5, 12, '#c9a24b');
  // speaker poles
  for (const x of [606, 624, 664, 706]) k.box(x, 204, 3, 72, '#6b6a68').box(x - 5, 198, 13, 15, '#a39f96').box(x - 3, 201, 9, 1, '#3b3b3f').box(x - 3, 204, 9, 1, '#3b3b3f').box(x - 3, 207, 9, 1, '#3b3b3f');
  // carnival truck
  k.box(716, 158, 196, 96, '#c9a24b').box(716, 158, 196, 9, '#c4472e').box(716, 244, 196, 10, '#8f2f27');
  k.poly('#8f2f27', [912, 254], [912, 192], [934, 194], [948, 224], [948, 254]).poly('#93b5d1', [916, 198], [931, 200], [941, 222], [916, 222]);
  k.text("PIKE'S PAGEANT", 814, 194, 18, '#5a1f1f', 'center', 'Georgia, serif').text('OF WONDERS', 814, 214, 15, '#5a1f1f', 'center', 'Georgia, serif').text('HARGROVE BROS', 814, 234, 9, '#b8903f', 'center');
  for (const x of [752, 872, 926]) k.oval(x, 258, 15, 15, '#0b1214').oval(x, 258, 6, 6, '#6b6a68');
  for (let i = 0; i < 26; i++) { const x = 330 + i * 24; const y = 150 + Math.sin(i * 0.5) * 10 - (i > 11 ? 6 : -34); if (i > 11) k.box(x, y, 3, 4, i % 2 ? '#f2dfaa' : '#e8795a'); }
  for (let i = 0; i < 60; i++) k.box(r() * w, 262 + r() * 90, 2 + r() * 5, 1, '#8fb27a');
}

function shopfront(k, x, w, top, wall, trim, sign, signC) {
  k.box(x, top, w, 266 - top, wall).box(x, top - 6, w, 8, trim).box(x, top + 26, w, 3, trim);
  k.box(x + 8, 206, w - 16, 48, '#14232a').box(x + 10, 208, w - 20, 44, '#2f4a7a').line(x + 14, 246, x + 40, 210, '#5a7fae', 3);
  if (sign) k.text(sign, x + w / 2, top + 19, 11, signC, 'center', 'Georgia, serif');
}

export function town_square(k, w) {
  k.fade(0, 0, w, 230, '#5a7fae', '#93b5d1', '#f2dfaa');
  for (const [x, y, s] of [[220, 60, 1], [700, 40, 1.5], [1060, 72, 1.1]]) k.oval(x, y, 60 * s, 12 * s, '#fff4d6').oval(x + 26 * s, y - 9 * s, 34 * s, 12 * s, '#fff4d6');
  k.box(1106, 96, 12, 140, '#a39f96').box(1130, 116, 9, 120, '#a39f96').oval(1112, 90, 6, 10, '#e8795a').oval(1112, 84, 3, 7, '#f2dfaa');
  k.trees(0, w, 240, 66, '#5f8f5e', 21).trees(0, w, 244, 40, '#3f6b4f', 5);
  k.box(0, 254, w, 20, '#a39f96').box(0, 254, w, 2, '#d8d2c4').ground(0, 272, w, 88, '#c08e56', '#96693e', '#e0b97e', 6);
  for (let i = 0; i < w; i += 44) k.box(i, 256, 1, 16, '#6b6a68');
  // Gem Theater
  shopfront(k, 78, 176, 96, '#5a1f1f', '#c9a24b');
  k.box(70, 156, 192, 44, '#c9a24b').box(74, 160, 184, 36, '#fff4d6').text('TERMINATO', 156, 176, 15, '#14232a', 'center').text('2', 156, 192, 14, '#c4472e', 'center');
  k.text('R', 218, 184, 15, '#14232a').box(158, 70, 16, 86, '#e0527a').text('G', 166, 88, 13, '#fff4d6', 'center').text('E', 166, 110, 13, '#fff4d6', 'center').text('M', 166, 132, 13, '#fff4d6', 'center').box(140, 212, 52, 42, '#c9a24b').box(148, 216, 36, 24, '#14232a');
  // Courthouse and jail door
  k.box(268, 128, 132, 138, '#d8d2c4').poly('#a39f96', [258, 130], [334, 92], [410, 130]).text('PARISH', 334, 122, 11, '#3b3b3f', 'center', 'Georgia, serif');
  for (const x of [278, 296, 362, 382]) k.box(x, 134, 9, 126, '#fff4d6').box(x + 7, 134, 2, 126, '#a39f96');
  k.box(306, 214, 48, 54, '#3b3b3f').box(310, 218, 40, 50, '#14232a').text('JAIL', 330, 208, 11, '#8f2f27', 'center');
  for (let i = 0; i < 4; i++) k.box(314 + i * 9, 220, 2, 20, '#6b6a68');
  // Bank
  shopfront(k, 414, 112, 120, '#6b6a68', '#c9a24b', 'TOLLIVER S&L', '#f2dfaa');
  k.box(444, 214, 38, 28, '#c9a24b').box(446, 216, 34, 24, '#fff4d6').box(458, 220, 8, 18, '#d8d2c4').box(469, 226, 2, 12, '#a39f96').box(468, 223, 4, 3, '#c4472e');
  // Monument
  k.box(566, 236, 84, 34, '#a39f96').box(574, 206, 68, 32, '#d8d2c4').box(574, 206, 68, 3, '#fff4d6').text('BEAUMONT', 608, 226, 9, '#3b3b3f', 'center', 'Georgia, serif').box(626, 256, 20, 12, '#fff4d6');
  k.box(594, 142, 26, 64, '#3f6b4f').box(596, 126, 20, 20, '#3f6b4f').poly('#2b4a45', [588, 128], [606, 112], [626, 128]).box(618, 148, 22, 6, '#3f6b4f').box(638, 116, 3, 40, '#2b4a45').box(600, 188, 6, 18, '#2b4a45').box(610, 188, 6, 18, '#2b4a45');
  for (const [x, y] of [[600, 108], [574, 202], [640, 202]]) k.oval(x, y, 4, 3, '#a39f96').box(x + 3, y - 2, 2, 1, '#c08e56');
  k.oak(772, 272, 1.35, '#4a3020', '#3f6b4f', '#8fb27a').box(762, 226, 22, 13, '#a39f96').box(764, 228, 18, 9, '#d8d2c4');
  shopfront(k, 868, 104, 132, '#2b4a45', '#c3d19a', 'BAIT + BEER', '#f2dfaa');
  // path to the landing
  k.poly('#96693e', [986, 270], [1002, 224], [1020, 224], [1044, 270]).box(980, 196, 6, 72, '#6e4a2e').box(962, 196, 60, 17, '#c08e56').text('OLD LANDING', 992, 208, 8, '#2a1c14', 'center');
  // reviewing stand
  k.box(1056, 238, 178, 32, '#c08e56').box(1056, 238, 178, 4, '#e0b97e');
  for (let i = 0; i < 9; i++) k.oval(1066 + i * 20, 246, 11, 8, i % 2 ? '#fff4d6' : (i % 4 ? '#c4472e' : '#2f4a7a'));
  k.box(1060, 150, 5, 90, '#d8d2c4').box(1226, 150, 5, 90, '#d8d2c4').box(1056, 146, 178, 22, '#c4472e').text("FOUNDERS' DAY 150", 1145, 162, 12, '#fff4d6', 'center', 'Georgia, serif');
  k.box(1238, 220, 42, 46, '#a39f96').poly('#6b6a68', [1238, 220], [1259, 206], [1280, 220]).text('ST. JUDE', 1259, 234, 7, '#3b3b3f', 'center');
}
