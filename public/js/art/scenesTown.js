// Placeholder paintings: the Dixie Drive-In, the Town Square, Magnolia Rest, the clinic and Plant Row.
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
  // the clinic: a narrow white front with a shingle
  k.box(38, 168, 38, 98, '#d8d2c4').box(36, 162, 42, 8, '#5f8f5e').box(42, 206, 32, 60, '#3b3b3f').box(45, 210, 26, 56, '#3f6b4f').box(49, 214, 18, 22, '#93b5d1').box(54, 219, 8, 10, '#fff4d6').box(66, 240, 3, 3, '#c9a24b');
  k.box(42, 178, 30, 18, '#fff4d6').box(42, 178, 30, 2, '#a39f96').text('DOC', 57, 191, 11, '#8f2f27', 'center');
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
  k.poly('#96693e', [243, 272], [251, 226], [260, 226], [270, 272]).box(254, 206, 3, 56, '#4a3020').box(242, 208, 27, 12, '#c4472e').text('SHOW', 255, 217, 8, '#fff4d6', 'center'); // the lane to the carnival
  // road out to the Indian Village, and the motor court's old arrow
  k.poly('#6b6a68', [390, 272], [402, 226], [412, 226], [424, 272]).box(405, 204, 3, 48, '#4a3020').poly('#c4472e', [388, 188], [418, 188], [428, 197], [418, 206], [388, 206]).text('VILLAGE', 406, 200, 7, '#fff4d6', 'center');
  // drive up to Magnolia Rest
  k.poly('#96693e', [528, 272], [540, 228], [548, 228], [560, 272]).box(529, 216, 3, 54, '#d8d2c4').box(555, 216, 3, 54, '#d8d2c4').box(527, 212, 33, 6, '#fff4d6').line(530, 246, 557, 246, '#6b6a68');
  // road out to Plant Row
  k.poly('#6b6a68', [656, 272], [672, 226], [686, 226], [702, 272]).box(690, 212, 3, 50, '#4a3020').box(660, 206, 40, 13, '#c9a24b').text('PLANT ROW', 680, 215, 7, '#2a1c14', 'center');
  // Monument
  k.box(566, 236, 84, 34, '#a39f96').box(574, 206, 68, 32, '#d8d2c4').box(574, 206, 68, 3, '#fff4d6').text('BEAUMONT', 608, 226, 9, '#3b3b3f', 'center', 'Georgia, serif').box(626, 256, 20, 12, '#fff4d6');
  k.box(594, 142, 26, 64, '#3f6b4f').box(596, 126, 20, 20, '#3f6b4f').poly('#2b4a45', [588, 128], [606, 112], [626, 128]).box(618, 148, 22, 6, '#3f6b4f').box(638, 116, 3, 40, '#2b4a45').box(600, 188, 6, 18, '#2b4a45').box(610, 188, 6, 18, '#2b4a45');
  for (const [x, y] of [[600, 108], [574, 202], [640, 202]]) k.oval(x, y, 4, 3, '#a39f96').box(x + 3, y - 2, 2, 1, '#c08e56');
  k.oak(772, 272, 1.35, '#4a3020', '#3f6b4f', '#8fb27a').box(762, 226, 22, 13, '#a39f96').box(764, 228, 18, 9, '#d8d2c4');
  // footpath down to Free Hope, with a sign the town did not put up
  k.poly('#96693e', [800, 272], [811, 228], [821, 228], [836, 272]).poly('#c08e56', [808, 272], [814, 230], [818, 230], [826, 272]).box(800, 216, 3, 50, '#6e4a2e').box(796, 214, 44, 14, '#4a3020').box(797, 215, 42, 12, '#fff4d6').text('FREE HOPE', 818, 224, 7, '#2b4a45', 'center');
  shopfront(k, 866, 70, 132, '#2b4a45', '#c3d19a');
  k.text('BAIT + BEER', 901, 150, 8, '#f2dfaa', 'center', 'Georgia, serif').box(938, 146, 42, 120, '#8f2f27').box(936, 140, 46, 8, '#c9a24b').box(938, 212, 30, 54, '#4a3020').box(941, 215, 24, 51, '#1d2a4a').box(945, 220, 16, 20, '#f2dfaa').text('MAMA', 959, 166, 9, '#f2dfaa', 'center').text('ODALIE', 959, 178, 9, '#f2dfaa', 'center').oval(959, 194, 7, 5, '#fff4d6').oval(959, 194, 3, 3, '#2f4a7a');
  // path to the landing
  k.poly('#96693e', [986, 270], [1002, 224], [1020, 224], [1044, 270]).box(980, 196, 6, 72, '#6e4a2e').box(962, 196, 60, 17, '#c08e56').text('OLD LANDING', 992, 208, 8, '#2a1c14', 'center');
  // reviewing stand
  k.box(1056, 238, 178, 32, '#c08e56').box(1056, 238, 178, 4, '#e0b97e');
  for (let i = 0; i < 9; i++) k.oval(1066 + i * 20, 246, 11, 8, i % 2 ? '#fff4d6' : (i % 4 ? '#c4472e' : '#2f4a7a'));
  k.box(1060, 150, 5, 90, '#d8d2c4').box(1226, 150, 5, 90, '#d8d2c4').box(1056, 146, 178, 22, '#c4472e').text("FOUNDERS' DAY 150", 1145, 162, 12, '#fff4d6', 'center', 'Georgia, serif');
  k.box(1238, 220, 42, 46, '#a39f96').poly('#6b6a68', [1238, 220], [1259, 206], [1280, 220]).text('ST. JUDE', 1259, 234, 7, '#3b3b3f', 'center');
}

export function magnolia_rest(k, w) {
  const r = rng(51);
  k.fade(0, 0, w, 240, '#5a7fae', '#93b5d1', '#f2dfaa');
  k.trees(0, w, 250, 90, '#5f8f5e', 31).trees(0, w, 254, 50, '#3f6b4f', 13);
  k.ground(0, 252, w, 108, '#8fb27a', '#5f8f5e', '#c3d19a', 15).poly('#c08e56', [0, 306], [420, 262], [484, 262], [560, 360], [0, 360]);
  // sold-off lots: stakes, ribbon, signs
  for (let i = 0; i < 5; i++) { const x = 62 + i * 30; k.box(x, 216, 3, 44, '#96693e').line(x, 222, x + 30, 222, '#e8795a', 2).box(x - 6, 200 + (i % 2) * 5, 22, 13, '#fff4d6').text('SOLD', x + 5, 210 + (i % 2) * 5, 7, '#c4472e', 'center'); }
  // the house: roof, wall, porch, six columns
  k.poly('#6b6a68', [226, 92], [300, 44], [580, 44], [640, 92]).box(222, 88, 420, 16, '#d8d2c4').box(222, 100, 420, 4, '#a39f96');
  k.box(236, 104, 392, 154, '#f2dfaa').box(236, 160, 392, 5, '#d8d2c4');
  for (const x of [276, 356, 516, 578]) k.box(x, 114, 34, 40, '#6b6a68').box(x + 3, 117, 28, 34, '#2f4a7a').box(x + 16, 117, 2, 34, '#d8d2c4').box(x, 182, 34, 62, '#6b6a68').box(x + 3, 185, 28, 56, '#14232a').box(x + 16, 185, 2, 56, '#d8d2c4');
  k.box(279, 185, 28, 56, '#93b5d1').box(292, 185, 2, 56, '#d8d2c4').glow(293, 214, 40, '#c3d19a', 0.4); // the cold window
  k.box(420, 160, 64, 98, '#d8d2c4').box(426, 166, 52, 92, '#2b4a45').box(432, 174, 18, 34, '#1f3a3f').box(454, 174, 18, 34, '#1f3a3f').box(470, 214, 4, 4, '#c9a24b');
  for (let i = 0; i < 70; i++) k.box(238 + r() * 386, 106 + r() * 146, 3 + r() * 8, 2 + r() * 3, i % 2 ? '#d8d2c4' : '#c08e56');
  for (const x of [240, 326, 398, 492, 552, 612]) k.box(x, 104, 15, 152, '#fff4d6').box(x + 11, 104, 4, 152, '#a39f96').box(x - 3, 104, 21, 6, '#d8d2c4').box(x - 3, 250, 21, 8, '#d8d2c4').box(x + 3, 130 + r() * 80, 5, 12, '#a39f96');
  k.box(228, 256, 408, 8, '#a39f96').box(404, 264, 96, 6, '#d8d2c4').box(396, 270, 112, 6, '#a39f96');
  // gift shop
  k.box(664, 176, 142, 82, '#93b5d1').poly('#8f2f27', [654, 178], [676, 152], [794, 152], [816, 178]).box(680, 194, 62, 40, '#6e4a2e').box(683, 197, 56, 34, '#fff4d6').box(762, 192, 30, 66, '#4a3020');
  k.text('GIFTS', 735, 171, 13, '#f2dfaa', 'center', 'Georgia, serif').box(696, 204, 30, 18, '#f2dfaa').box(700, 209, 22, 1, '#6b6a68').box(700, 213, 22, 1, '#6b6a68').box(700, 217, 14, 1, '#6b6a68');
  // hives under a magnolia
  k.oak(884, 262, 1.2, '#4a3020', '#3f6b4f', '#8fb27a');
  for (const x of [838, 872, 906]) k.box(x, 218, 25, 36, '#fff4d6').box(x, 230, 25, 1, '#a39f96').box(x, 242, 25, 1, '#a39f96').box(x - 2, 214, 29, 5, '#a39f96').box(x + 8, 249, 9, 2, '#2a1c14').box(x + 3 + r() * 20, 204 + r() * 8, 2, 2, '#c9a24b');
}

export function magnolia_library(k, w) {
  const r = rng(61);
  k.fade(0, 0, w, 262, '#2b4a45', '#3f6b4f', '#5f8f5e');
  for (let x = 10; x < w; x += 26) k.box(x, 20, 1, 190, '#8fb27a');
  k.box(0, 0, w, 18, '#4a3020').box(0, 16, w, 4, '#c9a24b').box(0, 212, w, 50, '#6e4a2e').box(0, 210, w, 4, '#96693e').box(0, 256, w, 8, '#2a1c14');
  k.planks(0, 262, w, 98, '#6e4a2e', '#4a3020', 17).oval(330, 312, 190, 30, '#5a1f1f').oval(330, 312, 176, 25, '#8f2f27');
  // way out, and a bucket under the leak
  k.box(0, 108, 38, 156, '#4a3020').box(0, 114, 32, 148, '#c3d19a').box(48, 246, 18, 16, '#6b6a68').box(48, 246, 18, 3, '#93b5d1');
  // shelves with gaps
  k.box(74, 66, 158, 194, '#2a1c14');
  for (let row = 0; row < 5; row++) { const y = 74 + row * 36; k.box(80, y, 146, 30, '#4a3020'); for (let x = 82; x < 218; x += 8) if (r() > 0.28) { const h = 18 + r() * 10; k.box(x, y + 30 - h, 6, h, ['#8f2f27', '#1d2a4a', '#96693e', '#2b4a45', '#c08e56'][Math.floor(r() * 5)]); } }
  // the General, and the pale squares where the others hung
  k.box(388, 66, 44, 56, '#8fb27a').box(446, 80, 36, 44, '#8fb27a');
  k.box(272, 56, 80, 104, '#c9a24b').box(279, 63, 66, 90, '#2a1c14').poly('#6b6a68', [284, 153], [294, 118], [330, 118], [340, 153]).oval(312, 98, 13, 17, '#e0b97e').poly('#d8d2c4', [300, 104], [324, 104], [318, 124], [306, 124]).box(299, 80, 26, 8, '#a39f96').box(294, 156, 36, 6, '#b8903f');
  // the diary on its stand. The marks are never legible here: only Maisie reads them
  k.poly('#4a3020', [304, 260], [308, 226], [316, 226], [320, 260]).poly('#6e4a2e', [276, 226], [284, 200], [340, 200], [348, 226]).poly('#f2dfaa', [284, 222], [290, 203], [311, 205], [311, 224]).poly('#fff4d6', [313, 224], [313, 205], [334, 203], [340, 222]);
  for (let i = 0; i < 4; i++) k.box(291, 208 + i * 4, 16, 1, '#96693e').box(317, 208 + i * 4, 17, 1, '#96693e');
  // the piano, clean, with a lamp on
  k.glow(536, 160, 90, '#f2dfaa', 0.5).box(430, 188, 134, 74, '#2a1c14').box(430, 186, 134, 4, '#96693e').box(424, 220, 146, 10, '#4a3020').box(434, 221, 126, 5, '#fff4d6');
  for (let x = 440; x < 558; x += 9) k.box(x, 221, 4, 3, '#0b1214');
  k.box(534, 164, 4, 22, '#c9a24b').poly('#3f6b4f', [522, 166], [530, 150], [542, 150], [550, 166]).poly('#96693e', [446, 186], [451, 164], [457, 164], [462, 186]).box(484, 166, 18, 20, '#c9a24b').box(486, 168, 14, 16, '#d8d2c4').box(468, 246, 54, 7, '#8f2f27').box(474, 253, 4, 12, '#2a1c14').box(512, 253, 4, 12, '#2a1c14');
}

function clinicWalls(k, w, seed) {
  k.fade(0, 0, w, 262, '#c3d19a', '#d8d2c4', '#f2dfaa').box(0, 0, w, 14, '#a39f96').box(0, 176, w, 86, '#8fb27a').box(0, 174, w, 4, '#5f8f5e').box(0, 256, w, 8, '#3f6b4f');
  k.box(0, 262, w, 98, '#d8d2c4');
  for (let row = 0; row < 5; row++) for (let x = (row % 2) * 32 - 16; x < w; x += 64) k.box(x, 264 + row * 20, 32, 20, '#a39f96');
  const r = rng(seed);
  for (let i = 0; i < 46; i++) k.box(r() * w, 20 + r() * 236, 3 + r() * 9, 1, i % 2 ? '#a39f96' : '#c3d19a');
  k.box(0, 108, 38, 156, '#6e4a2e');
}

export function clinic(k, w) {
  clinicWalls(k, w, 71);
  k.box(0, 114, 32, 148, '#93b5d1').box(0, 214, 32, 48, '#c08e56');
  // four empty chairs, and magazines
  for (let i = 0; i < 4; i++) { const x = 54 + i * 28; k.box(x, 200, 22, 26, '#c4472e').box(x, 226, 22, 7, '#8f2f27').box(x + 1, 233, 2, 28, '#3b3b3f').box(x + 19, 233, 2, 28, '#3b3b3f'); }
  k.box(83, 222, 20, 4, '#fff4d6').box(85, 218, 18, 4, '#5a7fae');
  // framed papers
  k.box(206, 80, 34, 28, '#4a3020').box(209, 83, 28, 22, '#fff4d6').box(213, 89, 20, 1, '#6b6a68').box(213, 94, 20, 1, '#6b6a68');
  k.box(248, 78, 26, 32, '#c9a24b').box(251, 81, 20, 26, '#96693e').oval(261, 90, 4, 5, '#e0b97e').box(255, 95, 12, 12, '#fff4d6').box(224, 116, 18, 20, '#3b3b3f').box(226, 118, 14, 16, '#fff4d6');
  // desk: phone, forms, butterscotch
  k.box(188, 212, 108, 7, '#96693e').box(192, 219, 100, 43, '#6e4a2e').box(198, 224, 28, 32, '#4a3020').box(258, 224, 28, 32, '#4a3020');
  k.box(196, 202, 22, 10, '#0b1214').box(194, 198, 26, 5, '#3b3b3f').box(228, 209, 22, 3, '#fff4d6').box(264, 194, 20, 18, '#93b5d1').box(266, 198, 16, 14, '#c9a24b').box(262, 191, 24, 4, '#a39f96');
  // a basin on the wall behind him
  k.box(322, 206, 40, 12, '#fff4d6').box(336, 218, 12, 40, '#a39f96').box(340, 194, 4, 12, '#6b6a68').box(328, 150, 28, 34, '#a39f96').box(330, 152, 24, 30, '#93b5d1');
  // exam table, clean paper, lamp
  k.glow(462, 180, 90, '#fff4d6', 0.5).box(396, 206, 130, 16, '#3f6b4f').poly('#5f8f5e', [396, 206], [404, 192], [440, 198], [440, 206]).box(414, 203, 92, 5, '#fff4d6').box(506, 203, 14, 26, '#fff4d6').box(404, 222, 114, 32, '#a39f96').box(410, 228, 48, 20, '#6b6a68').box(464, 228, 48, 20, '#6b6a68').box(408, 254, 6, 8, '#3b3b3f').box(508, 254, 6, 8, '#3b3b3f');
  // eye chart
  k.box(440, 70, 48, 88, '#fff4d6').box(440, 70, 48, 3, '#3b3b3f').text('E', 464, 96, 24, '#0b1214', 'center').text('F P', 464, 112, 13, '#0b1214', 'center').text('T O Z', 464, 126, 10, '#0b1214', 'center');
  for (let i = 0; i < 3; i++) k.box(448 + i * 3, 134 + i * 7, 32 - i * 6, 2, '#6b6a68');
  // back room door, not quite shut
  k.box(544, 124, 64, 138, '#6b6a68').box(548, 128, 56, 134, '#14232a').poly('#fff4d6', [556, 128], [604, 128], [604, 262], [556, 256]).box(564, 140, 32, 40, '#93b5d1').box(560, 200, 4, 7, '#c9a24b');
}

export function clinic_records(k, w) {
  clinicWalls(k, w, 83);
  k.box(0, 114, 32, 148, '#f2dfaa').fade(0, 0, w, 60, '#6b6a68', '#c3d19a');
  // X-ray arm on its rail, a plate stand, a lead apron on a nail
  k.box(66, 88, 134, 6, '#3b3b3f').box(120, 94, 14, 60, '#5f8f5e').box(100, 144, 56, 30, '#3f6b4f').poly('#2b4a45', [112, 174], [144, 174], [150, 192], [106, 192]).box(104, 150, 14, 8, '#c9a24b').line(134, 100, 190, 150, '#0b1214', 2);
  k.box(72, 222, 116, 10, '#a39f96').box(80, 232, 8, 30, '#6b6a68').box(172, 232, 8, 30, '#6b6a68').poly('#1d2a4a', [178, 128], [198, 128], [202, 196], [174, 196]).box(187, 122, 3, 7, '#3b3b3f');
  // light box: lit, and nothing on it
  k.glow(304, 140, 110, '#fff4d6', 0.6).box(248, 104, 112, 74, '#6b6a68').box(254, 110, 48, 62, '#d8d2c4').box(306, 110, 48, 62, '#fff4d6').box(254, 110, 100, 3, '#a39f96').box(340, 180, 8, 5, '#c4472e');
  // the film cabinet. The labels are only lines: only Remy gets a drawer open
  k.box(392, 112, 112, 150, '#6b6a68').box(392, 112, 112, 4, '#a39f96');
  for (let i = 0; i < 5; i++) { const y = 119 + i * 28; const bent = i === 2 ? 2 : 0; k.box(397, y + bent, 102, 25, '#a39f96').box(397, y + 23, 102, 2, '#3b3b3f').box(434, y + 14 + bent, 28, 4, '#3b3b3f').box(432, y + 4 + bent, 32, 7, '#fff4d6').box(436, y + 7 + bent, 22, 1, bent ? '#8f2f27' : '#6b6a68'); if (bent) for (const [x, h] of [[398, 9], [410, 6], [486, 11], [494, 7]]) k.box(x, y + 2, 5, h, '#96693e'); }
  // cot, blanket, a clock facing the wall
  k.box(524, 232, 96, 8, '#3f6b4f').box(524, 240, 96, 3, '#2b4a45').line(532, 243, 556, 262, '#4a3020', 3).line(556, 243, 532, 262, '#4a3020', 3).line(588, 243, 612, 262, '#4a3020', 3).line(612, 243, 588, 262, '#4a3020', 3).box(590, 220, 28, 12, '#96693e').box(528, 224, 26, 8, '#fff4d6').box(566, 204, 14, 14, '#c4472e').box(560, 218, 26, 4, '#6e4a2e');
}

function rowHouse(k, x, wall, door) {
  k.box(x + 6, 176, 128, 82, wall).poly('#6b6a68', [x, 178], [x + 22, 140], [x + 118, 140], [x + 140, 178]).box(x, 176, 140, 4, '#3b3b3f');
  for (let y = 186; y < 256; y += 9) k.box(x + 6, y, 128, 1, '#a39f96');
  k.box(x + 56, 194, 28, 64, '#3b3b3f').box(x + 59, 197, 22, 61, door).box(x + 77, 226, 2, 3, '#c9a24b');
  for (const wx of [18, 96]) k.windowLit(x + wx, 190, 26, 32, '#2f4a7a', '#d8d2c4');
  k.box(x + 4, 180, 5, 78, '#d8d2c4').box(x + 131, 180, 5, 78, '#d8d2c4').box(x, 256, 140, 6, '#96693e').box(x + 52, 262, 36, 5, '#6e4a2e');
}

export function plant_row(k, w) {
  k.fade(0, 0, w, 240, '#6b6a68', '#c08e56', '#e0b97e', '#f2dfaa');
  // the Plant, behind everything
  for (const [x, h] of [[180, 60], [420, 84], [700, 70], [860, 96]]) k.box(x, 236 - h, 12, h + 20, '#a39f96').oval(x + 16, 226 - h, 30, 9, '#a39f96').oval(x + 44, 216 - h, 36, 10, '#d8d2c4');
  for (const x of [1064, 1108, 1152]) k.box(x, 128, 38, 130, '#a39f96').oval(x + 19, 128, 19, 7, '#d8d2c4').box(x + 34, 130, 4, 126, '#6b6a68');
  k.trees(0, 1050, 250, 34, '#5f8f5e', 41).ground(0, 254, w, 106, '#96693e', '#6e4a2e', '#c08e56', 23).box(0, 266, w, 3, '#6e4a2e');
  // four houses off one set of plans
  rowHouse(k, 60, '#93b5d1', '#c4472e'); rowHouse(k, 232, '#c3d19a', '#5a7fae'); rowHouse(k, 404, '#d8d2c4', '#6e4a2e'); rowHouse(k, 576, '#fff4d6', '#5f8f5e');
  k.poly('#5a7fae', [84, 172], [98, 144], [158, 144], [166, 172]).box(92, 164, 8, 5, '#8f2f27').box(150, 164, 8, 5, '#8f2f27').box(102, 146, 8, 5, '#8f2f27').box(146, 146, 8, 5, '#8f2f27');
  k.box(328, 200, 26, 18, '#6e4a2e').box(331, 203, 14, 12, '#c9a24b').box(348, 204, 3, 3, '#fff4d6').box(348, 210, 3, 3, '#fff4d6');
  k.box(240, 240, 30, 4, '#4a3020').box(242, 218, 3, 40, '#4a3020');
  k.box(466, 206, 16, 20, '#fff4d6').box(469, 211, 10, 1, '#6b6a68').box(469, 215, 10, 1, '#6b6a68').box(469, 219, 7, 1, '#6b6a68');
  k.windowLit(594, 190, 26, 32, '#14232a', '#a39f96').windowLit(672, 190, 26, 32, '#14232a', '#a39f96');
  for (let i = 0; i < 5; i++) k.box(708, 206 + i * 8, 3, 1, '#4a3020');
  // the Police Jury: brick, a flag, and a door you can see from the gate
  k.box(744, 160, 140, 102, '#8f2f27').box(738, 134, 152, 28, '#d8d2c4').box(738, 158, 152, 4, '#a39f96').text('POLICE JURY', 814, 152, 13, '#5a1f1f', 'center', 'Georgia, serif');
  for (let y = 192; y < 258; y += 8) k.box(744, y, 140, 1, '#5a1f1f');
  k.box(790, 192, 48, 70, '#d8d2c4').box(794, 196, 40, 66, '#2b4a45').box(800, 202, 28, 26, '#f2dfaa').box(828, 232, 3, 4, '#c9a24b').windowLit(752, 198, 28, 34, '#f2dfaa', '#d8d2c4').windowLit(848, 198, 28, 34, '#f2dfaa', '#d8d2c4');
  k.box(894, 104, 3, 158, '#a39f96').box(897, 106, 30, 18, '#5a7fae').box(906, 111, 12, 8, '#fff4d6');
  // company store
  k.box(910, 166, 140, 96, '#c08e56').box(904, 144, 152, 26, '#4a3020').text('TOLLIVER MERCANTILE', 980, 161, 10, '#f2dfaa', 'center', 'Georgia, serif').box(918, 190, 46, 44, '#14232a').box(921, 193, 40, 38, '#5a7fae').box(996, 190, 46, 44, '#14232a').box(999, 193, 40, 38, '#5a7fae').box(968, 194, 24, 68, '#6e4a2e').box(971, 198, 18, 30, '#93b5d1');
  for (let i = 0; i < 14; i++) k.poly(i % 2 ? '#fff4d6' : '#c4472e', [910 + i * 10, 170], [920 + i * 10, 170], [920 + i * 10, 184], [910 + i * 10, 184]);
  for (let i = 0; i < 4; i++) k.box(924 + i * 9, 218, 6, 12, i % 2 ? '#c9a24b' : '#c4472e');
  // timekeeper's shack, leaning, full of boxes
  k.poly('#96693e', [1080, 262], [1084, 184], [1148, 180], [1146, 262]).poly('#6b6a68', [1072, 186], [1080, 172], [1150, 166], [1158, 180]).box(1090, 200, 20, 22, '#14232a').box(1092, 208, 7, 14, '#c08e56').box(1100, 204, 8, 18, '#e0b97e').poly('#4a3020', [1118, 262], [1120, 198], [1140, 197], [1139, 262]).box(1122, 230, 3, 5, '#a39f96');
  // the gate and the flare
  k.glow(1226, 46, 110, '#e8795a', 0.6).box(1222, 66, 8, 194, '#6b6a68').line(1226, 90, 1204, 258, '#6b6a68', 2).line(1226, 90, 1250, 258, '#6b6a68', 2).oval(1226, 48, 9, 20, '#e8795a').oval(1227, 54, 5, 12, '#fff4d6');
  for (let x = 1160; x < w; x += 10) k.box(x, 206, 2, 56, '#3b3b3f');
  k.box(1158, 206, w - 1158, 3, '#3b3b3f').box(1158, 236, w - 1158, 2, '#3b3b3f');
}

export function police_jury(k, w) {
  k.fade(0, 0, w, 262, '#c08e56', '#e0b97e', '#f2dfaa').box(0, 0, w, 12, '#6e4a2e').box(0, 184, w, 78, '#6e4a2e').box(0, 180, w, 5, '#4a3020').box(0, 256, w, 8, '#2a1c14');
  for (let x = 20; x < w; x += 40) k.box(x, 186, 2, 70, '#4a3020');
  k.planks(0, 262, w, 98, '#96693e', '#6e4a2e', 29).box(0, 108, 38, 156, '#4a3020').box(0, 114, 32, 148, '#93b5d1').box(44, 100, 18, 24, '#c9a24b').box(46, 102, 14, 20, '#fff4d6');
  // the map: the small print is only lines. Only Maisie reads it
  k.box(72, 62, 172, 106, '#4a3020').box(76, 66, 164, 98, '#fff4d6').text('RIVERFRONT RENEWAL', 158, 78, 10, '#2f4a7a', 'center').poly('#5a7fae', [76, 134], [120, 126], [180, 138], [240, 124], [240, 154], [76, 154]).box(84, 88, 60, 34, '#c4472e').box(154, 86, 78, 38, '#8fb27a');
  for (let i = 0; i < 6; i++) k.oval(162 + i * 12, 96 + (i % 2) * 14, 4, 5, '#3f6b4f');
  k.box(108, 122, 12, 22, '#6b6a68').box(186, 124, 30, 10, '#e0527a').box(82, 157, 54, 1, '#6b6a68').box(82, 160, 40, 1, '#6b6a68').box(204, 156, 30, 5, '#c4472e');
  // desk, gavel, matchbooks, a parade of pencils, a chair against the wall
  k.box(296, 172, 40, 46, '#5a1f1f').box(300, 176, 32, 34, '#8f2f27').box(272, 214, 112, 7, '#c08e56').box(276, 221, 104, 41, '#4a3020').box(284, 228, 38, 28, '#6e4a2e').box(334, 228, 38, 28, '#6e4a2e');
  k.box(282, 207, 18, 7, '#96693e').box(298, 209, 14, 2, '#c08e56').oval(328, 211, 11, 5, '#d8d2c4').box(322, 206, 5, 3, '#c4472e').box(329, 206, 5, 3, '#5a7fae');
  for (let i = 0; i < 6; i++) k.box(348 + i * 5, 206, 2, 8, '#c9a24b');
  // four faces that were president before him
  for (let i = 0; i < 4; i++) { const x = 270 + i * 36; k.box(x, 84, 28, 36, '#c9a24b').box(x + 3, 87, 22, 30, '#6e4a2e').oval(x + 14, 98, 5, 7, '#e8b088').box(x + 7, 106, 14, 11, '#3b3b3f'); }
  // filing cabinet: a flag, and a dish towel with something under it that only Trey can name
  k.box(474, 146, 62, 116, '#6b6a68').box(474, 146, 62, 3, '#a39f96');
  for (let i = 0; i < 4; i++) k.box(478, 152 + i * 27, 54, 24, '#a39f96').box(496, 166 + i * 27, 18, 3, '#3b3b3f').box(494, 157 + i * 27, 22, 6, '#fff4d6');
  k.poly('#fff4d6', [500, 146], [504, 136], [528, 136], [534, 146]).box(507, 137, 2, 9, '#c4472e').box(516, 137, 2, 9, '#c4472e').box(525, 137, 2, 9, '#c4472e').box(484, 104, 2, 42, '#c9a24b').poly('#5a7fae', [486, 106], [518, 110], [514, 138], [486, 134]).oval(500, 121, 5, 5, '#fff4d6');
  // the window: the gate, the flare, and a little fan
  k.glow(588, 110, 70, '#e8795a', 0.4).box(556, 84, 62, 84, '#d8d2c4').box(560, 88, 54, 76, '#e0b97e').box(596, 104, 4, 60, '#6b6a68').oval(598, 100, 4, 8, '#e8795a').box(560, 140, 54, 2, '#3b3b3f').box(586, 88, 2, 76, '#d8d2c4').box(552, 168, 70, 6, '#96693e');
  for (let x = 562; x < 612; x += 7) k.box(x, 142, 1, 22, '#3b3b3f');
  k.oval(568, 158, 9, 9, '#3b3b3f').oval(568, 158, 6, 6, '#a39f96').box(564, 166, 9, 3, '#3b3b3f');
}
