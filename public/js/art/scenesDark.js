// Placeholder paintings: the jail, the cemetery, the old landing, the carnival lot and the botanica, front and back.
import { rng } from './kit.js';
export { tailgate_truck, tape_projector, golf_cart, stand_hive, bunting_box, exercises, light_pole, shingle_bundle, porch_bricks, news_box } from './scenesProps.js';

export function parish_jail(k, w) {
  k.fade(0, 0, w, 262, '#6e4a2e', '#96693e', '#c08e56');
  k.box(0, 168, w, 94, '#3f6b4f').box(0, 164, w, 5, '#2b4a45').box(0, 256, w, 8, '#2a1c14');
  k.planks(0, 262, w, 98, '#6e4a2e', '#4a3020', 3);
  k.glow(330, 60, 190, '#f2dfaa', 0.7).line(330, 0, 330, 40, '#2a1c14').poly('#2b4a45', [310, 56], [322, 38], [338, 38], [350, 56]).oval(330, 58, 8, 4, '#fff4d6');
  // phone and corkboard
  k.box(64, 168, 30, 54, '#3b3b3f').box(67, 171, 24, 48, '#6b6a68').box(70, 174, 6, 34, '#14232a').box(80, 178, 8, 12, '#d8d2c4').line(74, 208, 86, 230, '#14232a', 2);
  k.box(118, 90, 84, 58, '#4a3020').box(121, 93, 78, 52, '#c08e56').box(126, 98, 22, 28, '#fff4d6').text('WANTED', 137, 105, 5, '#5a1f1f', 'center').box(154, 100, 18, 22, '#d8d2c4').box(178, 96, 16, 20, '#c3d19a').box(156, 126, 30, 14, '#fff4d6');
  k.box(20, 60, 34, 90, '#2a1c14').box(23, 63, 28, 84, '#93b5d1').box(36, 63, 1, 84, '#2a1c14').box(23, 104, 28, 1, '#2a1c14');
  // desk
  k.box(222, 244, 156, 8, '#c08e56').box(226, 252, 148, 34, '#6e4a2e').box(234, 258, 38, 20, '#4a3020').box(328, 258, 38, 20, '#4a3020');
  k.box(238, 236, 58, 8, '#a39f96').box(240, 232, 54, 4, '#6b6a68').box(246, 230, 18, 6, '#6e4a2e').box(270, 229, 18, 7, '#d8d2c4').box(276, 231, 4, 3, '#c4472e');
  k.box(320, 212, 24, 32, '#c9a24b').box(323, 215, 18, 26, '#fff4d6').oval(332, 224, 5, 6, '#e0b97e').box(326, 217, 12, 5, '#6e4a2e').box(327, 231, 10, 9, '#93b5d1');
  k.box(302, 234, 14, 10, '#0b1214').box(299, 231, 20, 4, '#0b1214');
  k.oval(400, 116, 24, 24, '#4a3020').oval(400, 116, 21, 21, '#fff4d6').line(400, 116, 400, 101, '#2a1c14', 2).line(400, 116, 410, 122, '#2a1c14', 2);
  // cell
  k.box(436, 74, 204, 190, '#2b4a45').box(436, 74, 204, 6, '#14232a').box(576, 98, 44, 34, '#1d2a4a').box(586, 104, 10, 10, '#f2dfaa');
  for (let i = 0; i < 4; i++) k.box(582 + i * 10, 98, 2, 34, '#0b1214');
  k.box(584, 236, 56, 6, '#6b6a68').box(584, 242, 56, 10, '#a39f96').box(596, 230, 26, 6, '#d8d2c4');
  k.planks(436, 262, 204, 98, '#4a3020', '#2a1c14', 5);
  for (const x of [440, 462]) k.box(x, 74, 4, 194, '#6b6a68').box(x, 74, 1, 194, '#a39f96');
  k.box(436, 150, 30, 5, '#6b6a68').box(456, 164, 9, 14, '#c9a24b');
  const r = rng(8);
  for (let i = 0; i < 40; i++) k.box(r() * w, r() * 160, 2 + r() * 6, 1, '#6e4a2e');
}

const tomb = (k, x, y, w, h, c, shade, cross) => {
  k.box(x, y - h, w, h, c).box(x + w - 6, y - h, 6, h, shade).poly(c, [x - 4, y - h], [x + w / 2, y - h - 16], [x + w + 4, y - h]).box(x + 8, y - h + 10, w - 20, h - 14, shade);
  if (cross) k.box(x + w / 2 - 1, y - h - 34, 3, 20, c).box(x + w / 2 - 7, y - h - 28, 15, 3, c);
};

export function cemetery(k, w) {
  k.fade(0, 0, w, 260, '#0b1214', '#1d2a4a', '#2f4a7a', '#3f6b4f');
  const r = rng(17);
  for (let i = 0; i < 70; i++) k.box(r() * w, r() * 130, 1, 1, '#d8d2c4');
  k.oval(250, 62, 27, 27, '#f2dfaa').oval(260, 56, 24, 24, '#1a2744');
  k.trees(0, w, 236, 84, '#14232a', 13).fade(0, 214, w, 44, '#2b4a4500', '#5f8f5e88');
  k.box(0, 214, 740, 46, '#2b4a45').box(0, 210, 740, 5, '#3f6b4f');
  for (let i = 0; i < 740; i += 26) k.box(i, 224 + (i % 52 ? 0 : 12), 14, 1, '#1f3a3f');
  k.ground(0, 256, w, 104, '#2b4a45', '#14232a', '#3f6b4f', 2);
  k.poly('#3b3b3f', [0, 316], [w, 300], [w, 334], [0, 350]).ground(0, 338, w, 22, '#1f3a3f', '#0b1214', '#3f6b4f', 9);
  tomb(k, 120, 268, 54, 62, '#a39f96', '#6b6a68', true);
  tomb(k, 196, 264, 40, 40, '#6b6a68', '#3b3b3f');
  tomb(k, 292, 270, 62, 74, '#d8d2c4', '#a39f96', true);
  tomb(k, 376, 264, 36, 32, '#6b6a68', '#3b3b3f');
  k.poly('#a39f96', [432, 270], [432, 240], [440, 228], [462, 228], [470, 240], [470, 270]).text('RIP', 451, 252, 9, '#3b3b3f', 'center');
  // the Beaumont crypt
  k.box(584, 146, 142, 122, '#a39f96').box(578, 262, 154, 8, '#6b6a68').poly('#d8d2c4', [574, 148], [655, 104], [736, 148]).poly('#a39f96', [594, 144], [655, 112], [716, 144]);
  k.text('BEAUMONT', 655, 141, 12, '#3b3b3f', 'center', 'Georgia, serif');
  for (const x of [590, 708]) k.box(x, 150, 12, 112, '#d8d2c4').box(x + 9, 150, 3, 112, '#6b6a68');
  k.box(618, 166, 74, 98, '#0b1214');
  k.oak(520, 262, 0.95, '#14232a', '#1f3a3f', '#3f6b4f');
  // Free Hope, outside the wall
  for (let i = 0; i < 9; i++) { const x = 764 + (i % 5) * 32 + (i > 4 ? 14 : 0); const y = 240 + (i > 4 ? 20 : 0); k.box(x, y - 18, 3, 20, '#c08e56').box(x - 5, y - 13, 13, 3, '#c08e56'); }
  for (let i = 0; i < 130; i++) k.box(752 + r() * 190, 236 + r() * 34, 1, 5 + r() * 6, i % 3 ? '#5f8f5e' : '#8fb27a');
  k.box(736, 196, 8, 64, '#3f6b4f').oak(910, 250, 0.8, '#14232a', '#14232a', '#2b4a45');
}

export function crypt_door(k, open) {
  if (open) {
    k.glow(38, 60, 60, '#f2dfaa', 0.8).box(8, 88, 60, 10, '#a39f96').box(8, 84, 60, 4, '#d8d2c4');
    k.box(26, 58, 3, 30, '#c4472e').box(26, 72, 18, 3, '#c4472e').box(43, 72, 3, 16, '#c4472e').box(52, 68, 11, 16, '#c9a24b').box(54, 71, 7, 10, '#fff4d6').box(12, 76, 14, 8, '#c08e56').box(12, 74, 14, 3, '#96693e');
    return;
  }
  for (let i = 0; i < 8; i++) k.box(2 + i * 10, 0, 3, 98, '#6b6a68').box(2 + i * 10, 0, 1, 98, '#a39f96');
  k.box(0, 20, 74, 3, '#6b6a68').box(0, 70, 74, 3, '#6b6a68').box(33, 46, 10, 12, '#c9a24b').box(35, 40, 6, 7, '#a39f96').box(37, 42, 2, 5, '#0b1214');
}

export function lady(k, x, y, s = 1, neon = 0.45) {
  const B = (a, b, c, d, col) => k.box(x + a * s, y + b * s, c * s, d * s, col);
  B(0, 44, 250, 22, '#8f2f27'); B(6, 24, 236, 20, '#d8d2c4'); B(16, 6, 206, 18, '#a39f96'); B(74, -10, 90, 16, '#d8d2c4');
  B(98, -46, 9, 38, '#14232a'); B(134, -46, 9, 38, '#14232a'); B(95, -50, 15, 5, '#c9a24b'); B(131, -50, 15, 5, '#c9a24b');
  for (let i = 0; i < 14; i++) { B(14 + i * 16, 30, 7, 9, '#f2dfaa'); if (i < 12) B(24 + i * 16, 11, 7, 8, i % 3 ? '#f2dfaa' : '#6b6a68'); }
  B(242, 14, 34, 50, '#5a1f1f'); for (let i = 0; i < 5; i++) B(242, 18 + i * 10, 34, 3, '#c4472e');
  B(46, -30, 156, 15, '#5a1f1f');
  k.text('LUCKY DELTA LADY', x + 124 * s, y - 18 * s, Math.max(7, 14 * s), '#e0527a', 'center').glow(x + 124 * s, y - 22 * s, 120 * s, '#e0527a', neon);
}

export function old_landing(k, w) {
  k.fade(0, 0, w, 210, '#1d2a4a', '#2f4a7a', '#8a4a5a', '#e8795a');
  k.trees(0, w, 206, 46, '#14232a', 31);
  k.fade(0, 204, w, 90, '#2f4a7a', '#1d2a4a', '#14232a');
  const r = rng(5);
  for (let i = 0; i < 150; i++) k.box(r() * w, 208 + r() * 74, 6 + r() * 26, 1, i % 4 ? '#5a7fae' : '#e8795a');
  lady(k, 574, 146);
  for (let i = 0; i < 16; i++) k.box(600 + r() * 220, 214 + i * 3, 12 + r() * 40, 1, '#e0527a');
  // bank, trestle
  k.poly('#4a3020', [0, 360], [0, 236], [210, 250], [390, 282], [400, 360]).ground(0, 280, 390, 80, '#6e4a2e', '#4a3020', '#96693e', 7);
  for (const x of [120, 220, 320]) k.box(x, 92, 11, 176, '#2a1c14').line(x + 5, 98, x + 105, 250, '#2a1c14', 5).line(x + 105, 98, x + 5, 250, '#2a1c14', 5);
  k.box(0, 80, 440, 15, '#2a1c14').box(0, 76, 440, 4, '#6b6a68');
  for (let i = 0; i < 440; i += 18) k.box(i, 71, 10, 5, '#4a3020');
  k.box(150, 256, 62, 14, '#3f6b4f').box(150, 252, 18, 6, '#a39f96').box(196, 246, 6, 10, '#c4472e');
  // signpost where the levee path leaves for the boat
  k.box(362, 236, 5, 46, '#4a3020').poly('#c08e56', [342, 234], [378, 234], [388, 242], [378, 250], [342, 250]).text('BOAT', 361, 246, 10, '#2a1c14', 'center');
  // pier
  k.planks(396, 278, w - 396, 82, '#6e4a2e', '#4a3020', 6).box(396, 274, w - 396, 5, '#96693e');
  for (const x of [420, 512, 604, 704, 796, 900]) k.box(x, 230, 14, 54, '#4a3020').box(x, 230, 4, 54, '#6e4a2e').box(x - 1, 228, 16, 4, '#96693e');
  k.oval(711, 246, 10, 4, '#e0b97e').oval(711, 250, 10, 4, '#c08e56');
  let x = 440;
  for (const step of [12, 26, 12, 26, 12, 40, 40, 40, 40, 40, 40]) { k.oval(x, 302 + (x % 5), 2, 1.4, '#2a1c14'); x += step; }
}

const bulbs = (k, x1, y1, x2, y2, sag) => {
  const at = (i) => [x1 + ((x2 - x1) * i) / 14, y1 + ((y2 - y1) * i) / 14 + Math.sin((i / 14) * Math.PI) * sag];
  for (let i = 0; i < 14; i++) k.line(...at(i), ...at(i + 1), '#2a1c14').oval(at(i)[0], at(i)[1] + 3, 2, 3, ['#f2dfaa', '#e8795a', '#fff4d6'][i % 3]);
};

const sideshow = (k, x, y, w, h, back, title) => {
  k.box(x - 3, y - 4, w + 6, 5, '#4a3020').box(x - 3, y, 3, 262 - y, '#6e4a2e').box(x + w, y, 3, 262 - y, '#6e4a2e');
  k.box(x, y, w, h, '#c9a24b').box(x + 4, y + 4, w - 8, h - 8, back).box(x + 4, y + 4, w - 8, 18, '#fff4d6').text(title, x + w / 2, y + 17, title.length > 12 ? 8 : 10, '#8f2f27', 'center', 'Georgia, serif');
};

// Front of house: what the town pays to look at.
export function carnival_lot(k, w) {
  k.fade(0, 0, w, 240, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, w, 250, 70, '#5f8f5e', 71).trees(0, w, 254, 42, '#3f6b4f', 23);
  k.ground(0, 252, w, 108, '#c08e56', '#96693e', '#e0b97e', 41);
  for (let i = 0; i < 60; i++) k.box((i * 157) % w, 270 + ((i * 53) % 84), 5, 1, i % 2 ? '#8fb27a' : '#e0b97e');
  // ticket booth, with the sheriff's notice
  k.box(58, 158, 60, 104, '#c4472e').poly('#fff4d6', [50, 160], [88, 136], [126, 160]).box(66, 176, 44, 34, '#4a3020').box(69, 179, 38, 28, '#14232a').box(76, 180, 24, 26, '#fff4d6').box(62, 210, 52, 5, '#c9a24b').text('$1', 88, 236, 17, '#fff4d6', 'center', 'Georgia, serif');
  for (let i = 0; i < 4; i++) k.box(80, 186 + i * 4, 16 - (i % 2) * 5, 1, '#6b6a68');
  // two banners the town likes, and Gideon's
  sideshow(k, 144, 78, 98, 142, '#3f6b4f', 'ALIGATOR BOY');
  k.poly('#8fb27a', [168, 214], [176, 146], [210, 146], [218, 214]).oval(193, 130, 14, 15, '#8fb27a').oval(188, 128, 2, 2, '#0b1214').oval(198, 128, 2, 2, '#0b1214').box(186, 136, 15, 4, '#fff4d6').poly('#5f8f5e', [216, 206], [236, 184], [234, 198], [218, 214]);
  for (let i = 0; i < 12; i++) k.box(178 + (i % 4) * 8, 154 + Math.floor(i / 4) * 16, 4, 3, '#5f8f5e');
  sideshow(k, 254, 78, 98, 142, '#1d2a4a', 'HUMAN VOLCANO');
  k.poly('#8f2f27', [284, 214], [290, 160], [316, 160], [322, 214]).oval(303, 146, 11, 13, '#e0b97e').poly('#e8795a', [297, 142], [282, 110], [298, 118], [303, 102], [309, 118], [326, 110], [309, 142]).poly('#f2dfaa', [300, 142], [296, 124], [303, 114], [311, 124], [307, 142]);
  sideshow(k, 372, 74, 96, 146, '#5a7fae', 'THE COLOSSUS');
  k.poly('#4a3020', [396, 216], [402, 178], [438, 178], [444, 216]).poly('#f2dfaa', [394, 180], [398, 142], [442, 142], [446, 180]).line(400, 148, 390, 116, '#e0b97e', 8).line(440, 148, 450, 116, '#e0b97e', 8).box(382, 102, 76, 14, '#3b3b3f').oval(458, 109, 5, 9, '#6b6a68').oval(420, 132, 11, 13, '#e0b97e').box(409, 118, 22, 6, '#2a1c14').box(415, 130, 2, 3, '#2a1c14').box(424, 130, 2, 3, '#2a1c14').line(416, 139, 425, 139, '#8f2f27');
  // ladder, bucket, rag
  k.line(478, 262, 486, 98, '#c08e56', 4).line(502, 262, 494, 98, '#c08e56', 4);
  for (let i = 0; i < 9; i++) k.line(480 + i * 0.7, 246 - i * 17, 500 - i * 0.7, 246 - i * 17, '#96693e', 3);
  k.box(506, 248, 14, 14, '#6b6a68').box(506, 248, 14, 3, '#a39f96').poly('#d8d2c4', [512, 246], [524, 250], [522, 260], [516, 254]);
  // free-show platform
  k.box(528, 226, 166, 36, '#8f2f27').box(522, 220, 178, 8, '#c08e56').box(560, 234, 102, 20, '#2b4a45').text('FREE SHOW 7:00', 611, 248, 11, '#fff4d6', 'center').box(528, 140, 4, 82, '#4a3020').box(690, 140, 4, 82, '#4a3020');
  bulbs(k, 530, 142, 692, 142, 16); bulbs(k, 470, 72, 530, 140, 12); bulbs(k, 694, 140, 792, 96, 14);
  // fortune tent, moons and all
  k.poly('#1d2a4a', [716, 262], [730, 172], [792, 100], [854, 172], [868, 262]).poly('#2f4a7a', [752, 262], [760, 168], [792, 100], [824, 168], [832, 262]).poly('#0b1214', [776, 262], [792, 196], [808, 262]).box(790, 88, 3, 14, '#c9a24b');
  k.box(740, 164, 104, 18, '#c9a24b').box(742, 166, 100, 14, '#5a1f1f').text('ZELDA SEES ALL', 792, 177, 10, '#f2dfaa', 'center', 'Georgia, serif').oval(742, 214, 8, 8, '#f2dfaa').oval(746, 212, 7, 7, '#1d2a4a').box(844, 206, 3, 3, '#f2dfaa').box(836, 230, 3, 3, '#f2dfaa').box(756, 238, 3, 3, '#f2dfaa');
  k.box(786, 238, 12, 24, '#6e4a2e').oval(792, 233, 8, 8, '#93b5d1').glow(792, 233, 20, '#c3d19a', 0.5);
  // the gap to the back
  k.box(876, 176, 5, 88, '#6e4a2e').box(926, 176, 5, 88, '#6e4a2e').box(881, 186, 45, 76, '#8fb27a').box(881, 240, 45, 22, '#c08e56').poly('#d8d2c4', [881, 186], [902, 186], [886, 262], [881, 262]).box(884, 172, 40, 12, '#fff4d6').text('STAFF', 904, 181, 8, '#3b3b3f', 'center');
}

export function banner_paint(k, open) {
  if (!open) return;
  k.ctx.save(); k.ctx.translate(50, 92); k.ctx.rotate(-0.5);
  k.text('KILLER', 0, 8, 28, '#8f2f27', 'center', 'sans-serif').text('KILLER', -1, 7, 28, '#c4472e', 'center', 'sans-serif');
  k.ctx.restore();
  k.oval(13, 122, 7, 3, '#c4472e').line(8, 116, 24, 124, '#c4472e', 3);
  for (const [x, y, h] of [[40, 98, 16], [56, 88, 22], [74, 76, 14]]) k.box(x, y, 2, h, '#c4472e');
}

export function truck_card(k, open) {
  if (open) k.box(1, 1, 28, 20, '#4a3020').box(2, 2, 26, 18, '#fff4d6').box(5, 6, 20, 2, '#8f2f27').box(5, 11, 18, 1, '#6b6a68').box(5, 14, 20, 1, '#6b6a68').box(14, 0, 2, 4, '#c9a24b');
}

// Backstage: where eight people live. The banners stop at the tent.
export function carnival_back(k, w) {
  k.fade(0, 0, w, 236, '#93b5d1', '#d8d2c4', '#f2dfaa').trees(0, w, 244, 96, '#5f8f5e', 83).trees(0, w, 250, 56, '#3f6b4f', 37);
  k.ground(0, 250, w, 110, '#c08e56', '#96693e', '#e0b97e', 53).poly('#2f4a7a', [0, 90], [30, 130], [44, 262], [0, 262]).line(30, 130, 44, 262, '#1d2a4a', 3);
  for (let i = 0; i < 40; i++) k.box((i * 131) % w, 254 + ((i * 37) % 30), 1, 5, i % 2 ? '#5f8f5e' : '#8fb27a');
  // wash line: spangles and overalls, same pins
  k.box(56, 124, 4, 138, '#6e4a2e').box(212, 124, 4, 138, '#6e4a2e').line(58, 130, 214, 130, '#fff4d6').box(66, 131, 22, 28, '#5a7fae').box(94, 131, 20, 34, '#e0527a').box(120, 131, 16, 20, '#fff4d6').box(192, 131, 16, 26, '#c3d19a');
  for (let i = 0; i < 8; i++) k.box(97 + (i % 3) * 6, 136 + i * 3, 2, 2, '#fff4d6');
  k.box(144, 131, 40, 34, '#2f4a7a').box(144, 165, 17, 44, '#2f4a7a').box(167, 165, 17, 44, '#2f4a7a').box(154, 140, 20, 12, '#5a7fae');
  // Gideon's wagon
  k.box(236, 142, 196, 82, '#8f2f27').box(236, 142, 196, 5, '#c9a24b').box(236, 217, 196, 7, '#c9a24b').box(258, 154, 152, 54, '#2a1c14').box(262, 192, 144, 12, '#d8d2c4').box(262, 188, 26, 7, '#fff4d6');
  k.poly('#f2dfaa', [230, 144], [246, 114], [422, 114], [438, 144]).line(230, 144, 438, 144, '#c08e56', 2).line(300, 114, 296, 144, '#c08e56').line(368, 114, 372, 144, '#c08e56');
  for (let i = 0; i < 9; i++) k.box(350 + i * 6, 164, 4, 12, ['#8f2f27', '#c9a24b', '#3f6b4f'][i % 3]).oval(262 + i * 17 + (i > 5 ? 17 : 0), 212, 3, 2, '#c9a24b');
  for (const x of [262, 406]) { k.oval(x, 240, 22, 22, '#c9a24b').oval(x, 240, 17, 17, '#96693e').oval(x, 240, 5, 5, '#2a1c14'); for (let a = 0; a < 4; a++) k.line(x - Math.cos(a * 0.785) * 18, 240 - Math.sin(a * 0.785) * 18, x + Math.cos(a * 0.785) * 18, 240 + Math.sin(a * 0.785) * 18, '#c9a24b', 2); }
  // one wide step. Mud on it, and nothing you can read
  k.box(308, 238, 64, 8, '#c08e56').box(308, 246, 64, 16, '#6e4a2e');
  for (let i = 0; i < 9; i++) k.oval(314 + i * 6.5, 240 + (i % 3) * 2, 4, 1.5, '#4a3020');
  // birdcage on a pole, door open
  k.box(464, 120, 3, 142, '#6e4a2e').oval(465, 134, 14, 8, '#a39f96').box(451, 134, 29, 40, '#93b5d1').box(451, 172, 29, 4, '#6b6a68').poly('#a39f96', [480, 148], [490, 144], [490, 166], [480, 166]);
  for (let i = 0; i < 6; i++) k.box(451 + i * 5.6, 134, 1, 40, '#6b6a68');
  // supper table; the big chair is railroad ties
  for (const [x, c] of [[486, '#5a7fae'], [508, '#c9a24b'], [530, '#8fb27a']]) k.box(x, 200, 15, 30, c).box(x + 4, 206, 7, 10, '#4a3020');
  k.box(542, 188, 28, 10, '#4a3020').box(542, 198, 7, 64, '#4a3020').box(563, 198, 7, 64, '#4a3020').box(540, 230, 32, 9, '#6e4a2e').box(444, 222, 98, 7, '#d8d2c4').box(452, 229, 4, 33, '#96693e').box(528, 229, 4, 33, '#96693e').oval(530, 221, 9, 3, '#fff4d6').box(470, 210, 12, 12, '#6b6a68').box(490, 215, 6, 7, '#fff4d6').box(502, 215, 6, 7, '#c4472e');
  // Zelda's trailer
  k.box(598, 120, 172, 118, '#a39f96').oval(598, 179, 14, 59, '#a39f96').oval(770, 179, 14, 59, '#a39f96').box(596, 166, 176, 72, '#d8d2c4').box(588, 196, 192, 4, '#5a7fae').oval(684, 240, 16, 16, '#0b1214').oval(684, 240, 7, 7, '#6b6a68').box(612, 142, 48, 34, '#6b6a68').box(615, 145, 42, 28, '#f2dfaa').box(615, 145, 9, 28, '#c4472e').box(648, 145, 9, 28, '#c4472e');
  k.box(722, 138, 36, 102, '#6b6a68').box(725, 141, 30, 99, '#4a3020').glow(740, 176, 26, '#f2dfaa', 0.6).box(720, 246, 40, 8, '#96693e');
  for (const x of [600, 620, 640]) k.box(x, 250, 12, 12, '#c9a24b').oval(x + 6, 246, 8, 6, '#5f8f5e').oval(x + 4, 243, 3, 3, '#c4472e').oval(x + 9, 245, 2, 2, '#e8795a');
}

// Front of house: a show, with a good shop hidden in it.
export function botanica(k, w) {
  k.fade(0, 0, w, 262, '#5a1f1f', '#8f2f27', '#6e4a2e').box(0, 0, w, 12, '#2a1c14').box(0, 256, w, 8, '#2a1c14').planks(0, 262, w, 98, '#6e4a2e', '#4a3020', 91).oval(300, 318, 170, 24, '#1d2a4a').oval(300, 318, 156, 19, '#2f4a7a');
  for (let i = 0; i < 9; i++) k.poly(i % 2 ? '#c9a24b' : '#e0527a', [i * 72, 12], [i * 72 + 72, 12], [i * 72 + 36, 34]);
  k.box(0, 108, 38, 156, '#4a3020').box(0, 114, 32, 148, '#93b5d1').box(0, 214, 32, 48, '#c08e56');
  // charm rack: pink plastic
  k.box(94, 128, 4, 134, '#a39f96').box(76, 256, 40, 6, '#6b6a68').box(62, 128, 68, 18, '#fff4d6').text('$3.99', 96, 141, 12, '#c4472e', 'center');
  for (let row = 0; row < 4; row++) { const y = 152 + row * 24; k.box(64, y, 64, 2, '#a39f96'); for (let i = 0; i < 6; i++) k.box(68 + i * 11, y, 1, 7, '#e0527a').oval(68 + i * 11, y + 11, 4, 5, '#e0527a').oval(69 + i * 11, y + 10, 2, 2, '#fff4d6'); }
  // candles, all the same candle; then the shelf that is not a show
  for (const [x, sw] of [[150, 72], [232, 56]]) { k.box(x, 78, sw, 184, '#2a1c14'); for (let y = 118; y < 262; y += 36) k.box(x + 3, y, sw - 6, 4, '#96693e'); }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) k.box(156 + i * 11, 98 + row * 36, 8, 20, ['#c4472e', '#c9a24b', '#5f8f5e', '#5a7fae'][(row + (i >> 1)) % 4]).box(159 + i * 11, 95 + row * 36, 2, 3, '#fff4d6');
  k.glow(186, 104, 60, '#f2dfaa', 0.3).box(156, 82, 60, 11, '#fff4d6').text('LUCK $2', 186, 91, 9, '#8f2f27', 'center');
  for (let i = 0; i < 5; i++) k.box(237 + i * 10, 106, 8, 12, '#fff4d6').box(237 + i * 10, 134, 7, 20, '#6e4a2e').box(238 + i * 10, 142, 5, 6, '#fff4d6').box(237 + i * 10, 214, 8, 12, '#8fb27a');
  for (let i = 0; i < 5; i++) if (i !== 2 && i !== 3) k.box(236 + i * 10, 184, 9, 3, '#a39f96').box(236 + i * 10, 187, 9, 3, '#6b6a68');
  // a small plain shelf: a cloth, a glass of water, yard flowers. No symbols here, on purpose
  k.box(306, 134, 56, 5, '#c08e56').box(310, 132, 48, 8, '#fff4d6').box(318, 118, 9, 14, '#93b5d1').box(340, 122, 9, 10, '#d8d2c4').line(344, 122, 340, 108, '#3f6b4f', 2).line(345, 122, 350, 106, '#3f6b4f', 2).oval(340, 106, 4, 4, '#f2dfaa').oval(350, 104, 4, 4, '#e8795a');
  // counter: skull, alligator in a hat, jar, a brass register
  k.box(306, 206, 138, 7, '#c08e56').box(310, 213, 130, 49, '#4a3020').box(316, 219, 54, 36, '#6e4a2e').box(380, 219, 54, 36, '#6e4a2e');
  k.glow(322, 196, 24, '#c3d19a', 0.6).oval(322, 196, 8, 8, '#d8d2c4').box(318, 202, 9, 4, '#d8d2c4').oval(319, 197, 2, 2, '#14232a').oval(325, 197, 2, 2, '#14232a').box(336, 190, 12, 16, '#c3d19a').oval(340, 198, 2, 2, '#fff4d6').oval(344, 202, 2, 2, '#fff4d6');
  k.box(398, 178, 38, 28, '#c9a24b').box(402, 170, 30, 10, '#b8903f').box(406, 172, 22, 6, '#fff4d6').box(402, 200, 30, 3, '#6e4a2e');
  for (let i = 0; i < 12; i++) k.oval(404 + (i % 6) * 5, 186 + (i > 5 ? 7 : 0), 1.6, 1.6, '#fff4d6');
  k.box(410, 98, 32, 4, '#4a3020').box(424, 100, 4, 7, '#a39f96');
  // Trey's cooler, and a mirror over it
  k.oval(506, 132, 19, 23, '#c9a24b').oval(506, 132, 15, 19, '#93b5d1').box(470, 186, 74, 76, '#d8d2c4').box(470, 186, 74, 9, '#a39f96').box(474, 206, 66, 24, '#2b4a45').text('LIVE BAIT', 507, 222, 10, '#f2dfaa', 'center').box(474, 246, 66, 2, '#a39f96').box(474, 251, 66, 2, '#a39f96');
  // beads
  k.box(552, 146, 64, 116, '#2a1c14').box(556, 150, 56, 112, '#c08e56').box(554, 128, 60, 14, '#fff4d6').text('EMPLOYEES', 584, 138, 9, '#8f2f27', 'center');
  for (let i = 0; i < 10; i++) for (let y = 150; y < 260; y += 7) k.oval(559 + i * 5.6, y + (i % 2) * 3, 2, 2.6, ['#c4472e', '#c9a24b', '#3f6b4f'][(i + (y / 7 | 0)) % 3]);
}

export function shop_apron(k, open) {
  if (open) k.poly('#3f6b4f', [12, 6], [20, 6], [25, 24], [27, 70], [5, 70], [7, 24]).poly('#5f8f5e', [16, 8], [20, 8], [24, 26], [25, 68], [16, 68]).line(12, 8, 16, 2, '#2b4a45', 2).line(20, 8, 16, 2, '#2b4a45', 2).box(5, 40, 22, 2, '#2b4a45');
}

export function honor_box(k, open) {
  if (open) k.box(2, 14, 40, 13, '#6e4a2e').box(2, 14, 40, 3, '#c9a24b').box(12, 0, 24, 14, '#fff4d6').box(15, 3, 18, 1, '#6b6a68').box(15, 6, 14, 1, '#6b6a68').box(15, 9, 16, 1, '#8f2f27').box(6, 12, 8, 3, '#8fb27a');
}

// Behind the beads: where she works. Nothing from the front comes back here.
export function botanica_back(k, w) {
  k.fade(0, 0, w, 262, '#8fb27a', '#c3d19a', '#f2dfaa').box(0, 0, w, 10, '#6e4a2e').box(0, 184, w, 78, '#d8d2c4').box(0, 182, w, 4, '#a39f96').box(0, 256, w, 8, '#6b6a68').box(0, 262, w, 98, '#c08e56');
  for (let row = 0; row < 5; row++) for (let x = (row % 2) * 32 - 16; x < w; x += 64) k.box(x, 264 + row * 20, 32, 20, '#e0b97e');
  k.box(0, 108, 38, 156, '#6e4a2e').box(0, 114, 32, 148, '#5a1f1f');
  for (let i = 0; i < 6; i++) for (let y = 116; y < 260; y += 7) k.oval(3 + i * 5.4, y + (i % 2) * 3, 2, 2.6, i % 2 ? '#c9a24b' : '#c4472e');
  // the letter, in the good frame. Only lines
  k.box(66, 84, 48, 60, '#c9a24b').box(70, 88, 40, 52, '#4a3020').box(74, 92, 32, 44, '#fff4d6').box(78, 98, 14, 2, '#6b6a68').box(78, 108, 24, 1, '#6b6a68').box(78, 113, 18, 1, '#6b6a68').box(88, 126, 14, 1, '#2f4a7a');
  // work table: scale, mortar, manual, leaves on newspaper
  k.box(130, 220, 128, 7, '#96693e').box(136, 227, 6, 35, '#6e4a2e').box(246, 227, 6, 35, '#6e4a2e').box(158, 192, 3, 28, '#c9a24b').box(142, 194, 35, 2, '#c9a24b').line(144, 196, 144, 206, '#b8903f').line(175, 196, 175, 208, '#b8903f').oval(144, 207, 7, 2, '#c9a24b').oval(175, 209, 7, 2, '#c9a24b').box(150, 217, 19, 3, '#b8903f');
  k.poly('#a39f96', [186, 206], [202, 206], [199, 220], [189, 220]).line(196, 206, 204, 196, '#6b6a68', 3).box(180, 215, 5, 5, '#8f2f27').box(208, 217, 46, 3, '#fff4d6');
  for (let i = 0; i < 8; i++) k.oval(212 + i * 5, 215 - (i % 2) * 2, 3, 1.8, i % 2 ? '#5f8f5e' : '#3f6b4f');
  for (let i = 0; i < 5; i++) k.line(140 + i * 25, 96, 140 + i * 25, 106, '#e0b97e').poly(i % 2 ? '#5f8f5e' : '#3f6b4f', [136 + i * 25, 106], [144 + i * 25, 106], [149 + i * 25, 134], [131 + i * 25, 134]);
  k.box(132, 94, 124, 3, '#6e4a2e');
  // paper sacks. The initials are only marks
  for (const y of [132, 176]) { k.box(276, y, 92, 5, '#96693e'); for (let i = 0; i < 6; i++) { const h = 24 + ((i * 7 + y) % 5) * 2; k.box(279 + i * 15, y - h, 13, h, '#c08e56').box(279 + i * 15, y - h, 13, 5, '#96693e').box(283 + i * 15, y - h + 11, 5, 2, '#4a3020'); } }
  // the other chair, tissues, her table with the light bill and an adding machine
  k.glow(456, 176, 80, '#fff4d6', 0.6).box(396, 192, 7, 70, '#6e4a2e').box(396, 192, 30, 30, '#5a7fae').box(396, 226, 44, 8, '#6e4a2e').box(434, 212, 6, 50, '#6e4a2e').box(400, 212, 40, 4, '#96693e');
  k.box(450, 218, 86, 6, '#c08e56').box(456, 224, 5, 38, '#96693e').box(526, 224, 5, 38, '#96693e').box(452, 210, 15, 8, '#93b5d1').box(456, 205, 7, 6, '#fff4d6').box(472, 215, 22, 3, '#fff4d6').box(500, 204, 24, 14, '#6b6a68').box(506, 194, 12, 11, '#fff4d6').box(503, 208, 17, 6, '#d8d2c4');
  k.box(454, 150, 3, 14, '#3b3b3f').line(456, 10, 456, 150, '#3b3b3f').poly('#3f6b4f', [440, 172], [450, 158], [462, 158], [472, 172]).oval(456, 172, 6, 3, '#fff4d6');
  // back door: a sock on the bell, a plane on the sill
  k.box(552, 118, 60, 144, '#6e4a2e').box(556, 122, 52, 140, '#2f4a7a').box(562, 130, 40, 44, '#93b5d1').box(581, 130, 2, 44, '#2f4a7a').box(600, 200, 4, 7, '#c9a24b').box(552, 256, 60, 6, '#a39f96').line(566, 106, 566, 118, '#3b3b3f', 2).box(561, 108, 10, 18, '#fff4d6').box(561, 122, 15, 6, '#fff4d6').box(561, 110, 10, 2, '#c4472e').box(560, 172, 44, 5, '#96693e').box(574, 166, 22, 6, '#6b6a68').box(588, 160, 5, 7, '#6e4a2e');
}
