// Placeholder paintings: the Lucky Delta Lady (saloon, top deck and pilothouse) and the Indian Village (front and back porch).
import { rng } from './kit.js';

export function delta_lady_saloon(k, w) {
  const r = rng(21);
  k.fade(0, 0, w, 262, '#2a1c14', '#5a1f1f', '#8f2f27');
  for (let x = 12; x < w; x += 24) k.box(x, 26, 2, 160, '#5a1f1f');
  k.box(0, 186, w, 76, '#4a3020').box(0, 184, w, 4, '#96693e').box(0, 256, w, 8, '#2a1c14');
  for (let x = 0; x < w; x += 60) k.box(x + 4, 194, 52, 56, '#6e4a2e').box(x + 8, 198, 44, 48, '#4a3020');
  k.box(0, 0, w, 24, '#4a3020').box(0, 22, w, 4, '#c9a24b');
  // sticky carpet
  k.fade(0, 262, w, 98, '#5a1f1f', '#2a1c14');
  for (let i = 0; i < 150; i++) k.box(r() * w, 266 + r() * 92, 5 + r() * 9, 2, i % 3 ? '#8f2f27' : '#c9a24b');
  // gangway, daylight outside
  k.box(0, 120, 40, 146, '#2a1c14').box(0, 126, 34, 140, '#93b5d1').box(0, 214, 34, 48, '#5f8f5e');
  // bar
  k.box(86, 70, 200, 88, '#2a1c14').box(92, 76, 188, 76, '#5a7fae').box(92, 112, 188, 4, '#96693e').box(92, 148, 188, 4, '#96693e');
  for (let i = 0; i < 11; i++) { const y = i < 6 ? 90 : 126; const x = 104 + (i % 6) * 29; k.box(x, y, 9, 22, ['#3f6b4f', '#96693e', '#c9a24b'][i % 3]).box(x + 3, y - 7, 3, 7, '#2a1c14').box(x + 1, y + 8, 7, 6, '#fff4d6'); }
  k.box(78, 194, 218, 10, '#c08e56').box(84, 204, 206, 58, '#6e4a2e').box(84, 244, 206, 3, '#c9a24b');
  for (let i = 0; i < 4; i++) k.box(94 + i * 49, 210, 38, 30, '#4a3020');
  k.box(232, 180, 26, 14, '#fff4d6').box(118, 184, 8, 10, '#d8d2c4').box(134, 184, 8, 10, '#d8d2c4');
  // sign, air conditioner, Ma's chair
  k.box(306, 40, 128, 34, '#0b1214').text('PRIVATE', 370, 54, 11, '#e0527a', 'center').text('CARD CLUB', 370, 68, 11, '#e0527a', 'center').glow(370, 56, 80, '#e0527a', 0.35);
  k.box(338, 96, 64, 44, '#a39f96').box(338, 96, 64, 4, '#d8d2c4').box(390, 104, 7, 7, '#3b3b3f');
  for (let i = 0; i < 6; i++) k.box(344, 105 + i * 5, 40, 2, '#3b3b3f');
  k.line(370, 140, 366, 180, '#93b5d1').box(350, 196, 40, 44, '#c4472e').box(344, 236, 52, 10, '#8f2f27').box(348, 246, 4, 18, '#2a1c14').box(388, 246, 4, 18, '#2a1c14').text('MA', 370, 222, 11, '#f2dfaa', 'center');
  // deck plan in a frame. The pencil on it is never legible here: only Maisie reads it
  k.box(556, 62, 66, 44, '#c9a24b').box(559, 65, 60, 38, '#f2dfaa').poly('#93b5d1', [563, 84], [576, 74], [606, 74], [614, 78], [614, 90], [606, 94], [576, 94]).box(580, 79, 20, 10, '#fff4d6').box(604, 77, 7, 14, '#c4472e').box(566, 98, 40, 1, '#a39f96').oval(588, 96, 3, 2, '#c9a24b');
  // card table, lamp, six chairs, and the wire
  k.glow(502, 160, 170, '#f2dfaa', 0.55).line(502, 24, 502, 110, '#0b1214', 2).poly('#3f6b4f', [470, 132], [488, 108], [516, 108], [534, 132]).oval(502, 132, 32, 4, '#fff4d6');
  for (const x of [436, 480, 524, 562]) k.box(x - 9, 186, 20, 32, '#2a1c14').box(x - 6, 190, 14, 24, '#6e4a2e');
  k.box(492, 226, 20, 36, '#2a1c14').oval(502, 264, 34, 5, '#2a1c14').oval(502, 222, 78, 19, '#4a3020').oval(502, 219, 72, 15, '#3f6b4f').oval(502, 219, 66, 12, '#5f8f5e');
  for (const [x, y] of [[470, 218], [478, 221], [520, 214], [530, 224]]) k.box(x, y, 7, 5, '#fff4d6');
  for (const [x, c] of [[494, '#c4472e'], [502, '#fff4d6'], [510, '#1d2a4a']]) k.box(x, 214, 6, 7, c);
  for (const x of [414, 578]) k.box(x, 214, 20, 28, '#2a1c14').box(x + 2, 242, 3, 20, '#2a1c14').box(x + 15, 242, 3, 20, '#2a1c14');
  k.line(504, 28, 846, 28, '#0b1214').line(846, 28, 846, 260, '#0b1214').line(846, 260, 862, 260, '#0b1214');
  // galley stairs, going down
  k.box(622, 200, 96, 64, '#2a1c14').box(628, 206, 84, 58, '#0b1214');
  for (let i = 0; i < 5; i++) k.box(632 + i * 6, 212 + i * 10, 76 - i * 12, 5, '#96693e');
  k.glow(670, 258, 40, '#e8795a', 0.6).box(622, 170, 5, 94, '#c9a24b').box(713, 170, 5, 94, '#c9a24b').box(622, 168, 96, 5, '#c9a24b');
  k.text('GALLEY', 670, 162, 11, '#f2dfaa', 'center').line(626, 196, 670, 208, '#a39f96', 2).line(670, 208, 714, 196, '#a39f96', 2).box(658, 206, 24, 14, '#fff4d6');
  // stairs up, daylight at the top
  k.box(740, 58, 92, 206, '#2a1c14').fade(746, 64, 80, 200, '#93b5d1', '#4a3020', '#2a1c14');
  for (let i = 0; i < 11; i++) k.box(748 + i * 2.6, 248 - i * 15, 76 - i * 5.2, 5, '#c08e56').box(748 + i * 2.6, 253 - i * 15, 76 - i * 5.2, 6, '#4a3020');
  k.line(748, 226, 774, 74, '#c9a24b', 3).line(824, 226, 798, 74, '#c9a24b', 3);
  // pilothouse door
  k.box(852, 126, 74, 138, '#2a1c14').box(858, 132, 62, 130, '#6e4a2e').box(866, 176, 46, 34, '#4a3020').box(866, 218, 46, 36, '#4a3020').box(866, 140, 46, 28, '#14232a');
  k.text('PILOTHOUSE', 889, 121, 9, '#f2dfaa', 'center').box(858, 196, 18, 4, '#a39f96').box(861, 199, 13, 13, '#c9a24b').box(866, 204, 3, 5, '#2a1c14');
}

export function delta_lady_deck(k, w) {
  const r = rng(33);
  k.fade(0, 0, w, 176, '#5a7fae', '#93b5d1', '#d8d2c4');
  for (const [x, y, s] of [[470, 48, 1], [760, 70, 1.4], [1120, 40, 1.1]]) k.oval(x, y, 60 * s, 9 * s, '#d8d2c4').oval(x + 20, y - 8 * s, 34 * s, 10 * s, '#fff4d6');
  k.trees(0, w, 174, 62, '#3f6b4f', 23).trees(0, w, 178, 34, '#2b4a45', 41);
  k.fade(0, 176, w, 90, '#5a7fae', '#2f4a7a', '#1f3a3f');
  for (let i = 0; i < 190; i++) k.box(r() * w, 182 + r() * 74, 6 + r() * 24, 1, i % 4 ? '#5a7fae' : '#93b5d1');
  // the bank, the trestle and the old pier: close
  k.poly('#6e4a2e', [980, 178], [1040, 178], [1040, 212], [962, 208], [944, 196]).box(944, 176, 110, 6, '#5f8f5e');
  for (const x of [990, 1024]) k.box(x, 128, 6, 62, '#2a1c14');
  k.line(993, 134, 1027, 182, '#2a1c14', 3).line(1027, 134, 993, 182, '#2a1c14', 3).box(962, 122, 110, 7, '#2a1c14').text('1926', 1010, 128, 7, '#d8d2c4', 'center');
  for (const x of [744, 784, 824, 864, 904, 944]) k.box(x, 176, 7, 44, '#4a3020').box(x, 176, 2, 44, '#96693e').box(x - 1, 174, 9, 3, '#c08e56').box(x - 4, 221, 16, 1, '#1f3a3f');
  k.box(734, 194, 240, 10, '#6e4a2e').box(734, 192, 240, 3, '#c08e56');
  for (let x = 742; x < 972; x += 9) k.box(x, 195, 1, 8, '#4a3020');
  // tilted deck, bad paint
  k.planks(0, 262, w, 98, '#a39f96', '#6b6a68', 14);
  for (let i = 0; i < 60; i++) k.box(r() * w, 268 + r() * 90, 4 + r() * 16, 2, i % 2 ? '#c08e56' : '#d8d2c4');
  // rail, with a gap where the davit swings out
  for (const [a, b] of [[420, 1118], [1236, w]]) { k.box(a, 226, b - a, 5, '#fff4d6').box(a, 246, b - a, 3, '#d8d2c4').box(a, 262, b - a, 4, '#6b6a68'); for (let x = a; x < b; x += 34) k.box(x, 228, 4, 36, '#d8d2c4'); }
  // cabin and sign from behind
  k.box(100, 116, 318, 148, '#d8d2c4').box(92, 108, 334, 10, '#8f2f27').box(100, 118, 318, 5, '#a39f96');
  for (let y = 134; y < 260; y += 12) k.box(100, y, 318, 1, '#a39f96');
  for (const x of [134, 330]) k.box(x, 152, 60, 46, '#6b6a68').box(x + 4, 156, 52, 38, '#14232a').box(x + 4, 156, 20, 38, '#c9a24b');
  k.box(226, 146, 66, 118, '#6b6a68').box(232, 152, 54, 110, '#8f2f27').box(240, 160, 38, 38, '#14232a').box(262, 176, 8, 12, '#c9a24b').box(276, 210, 5, 6, '#c9a24b').box(226, 260, 66, 5, '#4a3020');
  k.oval(306, 272, 12, 4, '#96693e').oval(306, 272, 9, 2.6, '#a39f96');
  for (const x of [128, 236, 344]) k.box(x, 54, 4, 56, '#3b3b3f').line(x, 58, x + 26, 108, '#3b3b3f', 2);
  k.box(112, 58, 250, 46, '#3b3b3f').box(116, 62, 242, 38, '#6b6a68');
  k.ctx.save(); k.ctx.translate(237, 0); k.ctx.scale(-1, 1);
  k.text('LUCKY', 0, 94, 36, '#e0527a', 'center'); k.ctx.restore();
  k.text('NSHINE EXCURSIONS', 259, 142, 12, '#a39f96', 'center').glow(237, 80, 130, '#e0527a', 0.25);
  // stairs down
  k.box(0, 258, 58, 74, '#2a1c14');
  for (let i = 0; i < 5; i++) k.box(4, 266 + i * 13, 48 - i * 5, 6, '#96693e');
  k.box(56, 224, 4, 84, '#c9a24b').box(0, 224, 60, 4, '#c9a24b');
  // galley stovepipe
  k.box(570, 184, 20, 80, '#3b3b3f').box(570, 184, 5, 80, '#6b6a68').poly('#3b3b3f', [562, 184], [580, 168], [598, 184]).box(562, 258, 36, 6, '#2a1c14');
  for (let i = 0; i < 5; i++) k.oval(583 + i * 7, 160 - i * 12, 5 + i * 2.4, 4 + i * 1.6, i % 2 ? '#d8d2c4' : '#fff4d6');
  // the marks: small, even, close together, up and back
  for (let x = 476; x <= 686; x += 14) k.oval(x, 280, 2, 1.4, '#2a1c14').oval(x + 5, 290, 2, 1.4, '#2a1c14');
  // the pilothouse, up on legs over the river side, window propped open
  k.box(1184, 104, 6, 160, '#d8d2c4').box(1262, 104, 6, 160, '#d8d2c4').box(1172, 24, 104, 80, '#fff4d6').box(1164, 14, 116, 11, '#8f2f27').box(1172, 98, 104, 6, '#a39f96');
  for (let y = 78; y < 98; y += 7) k.box(1172, y, 104, 1, '#d8d2c4');
  k.box(1188, 36, 72, 38, '#6b6a68').box(1191, 39, 66, 32, '#14232a').poly('#93b5d1', [1191, 39], [1257, 39], [1262, 53], [1186, 53]).line(1200, 70, 1200, 53, '#d8d2c4', 2);
  // davit, winch, skiff on the river side. The counter is never legible here: only Remy reads it
  k.box(1126, 118, 8, 146, '#3b3b3f').line(1130, 122, 1176, 104, '#3b3b3f', 7).line(1176, 104, 1206, 118, '#3b3b3f', 7).line(1206, 118, 1206, 190, '#e0b97e', 2);
  k.line(1206, 160, 1166, 192, '#e0b97e', 1).line(1206, 160, 1244, 192, '#e0b97e', 1);
  k.poly('#5f8f5e', [1148, 190], [1262, 190], [1246, 214], [1162, 214]).box(1146, 187, 118, 5, '#c3d19a').line(1160, 188, 1238, 180, '#c08e56', 3).line(1172, 188, 1250, 181, '#c08e56', 3);
  k.box(1060, 236, 48, 28, '#3b3b3f').oval(1080, 224, 20, 18, '#6b6a68').oval(1080, 224, 13, 12, '#e0b97e').oval(1080, 224, 5, 5, '#2a1c14').line(1080, 224, 1058, 206, '#2a1c14', 4).box(1052, 200, 7, 10, '#c4472e').line(1092, 212, 1130, 124, '#e0b97e', 2);
  k.box(1094, 238, 18, 11, '#c9a24b').box(1096, 240, 14, 7, '#0b1214').box(1098, 242, 2, 3, '#a39f96').box(1102, 242, 2, 3, '#a39f96').box(1106, 242, 2, 3, '#a39f96').line(1066, 240, 1064, 250, '#d8d2c4').box(1058, 249, 14, 12, '#fff4d6').box(1060, 252, 10, 1, '#6b6a68').box(1060, 255, 10, 1, '#6b6a68');
}

// Ma's best secret: one window, one safe, and a machine that listens to the card table.
export function pilothouse(k, w) {
  k.fade(0, 0, w, 262, '#96693e', '#6e4a2e', '#4a3020');
  for (let x = 0; x < w; x += 20) k.box(x, 0, 1, 262, '#4a3020');
  k.box(0, 0, w, 20, '#4a3020').box(0, 18, w, 4, '#c9a24b').box(0, 256, w, 8, '#2a1c14');
  k.planks(0, 262, w, 98, '#96693e', '#4a3020', 19);
  // side window, propped open, with the way out under it
  k.box(12, 82, 104, 182, '#4a3020').fade(20, 90, 88, 116, '#93b5d1', '#d8d2c4', '#8fb27a').box(20, 176, 88, 30, '#5a7fae').poly('#d8d2c4', [20, 90], [108, 90], [116, 112], [12, 112]).line(34, 206, 34, 112, '#a39f96', 3).oval(34, 110, 4, 6, '#d8d2c4');
  k.box(20, 206, 88, 6, '#c08e56').box(30, 230, 68, 30, '#6e4a2e').box(26, 226, 76, 6, '#c08e56');
  // front window: river, trestle, the old pier
  k.box(134, 62, 154, 92, '#4a3020').fade(142, 70, 138, 40, '#5a7fae', '#d8d2c4');
  for (let i = 0; i < 14; i++) k.oval(151 + i * 9, 107, 8, 4 + (i * 5) % 4, i % 3 ? '#3f6b4f' : '#2b4a45');
  k.fade(142, 110, 138, 36, '#5a7fae', '#2f4a7a');
  k.box(204, 116, 58, 4, '#c08e56');
  for (const x of [208, 218, 228, 238, 248, 258]) k.box(x, 114, 2, 13, '#4a3020');
  k.box(250, 100, 30, 3, '#2a1c14').box(256, 100, 2, 16, '#2a1c14').box(272, 100, 2, 16, '#2a1c14').box(209, 70, 4, 76, '#4a3020').box(134, 150, 154, 5, '#c08e56');
  // the safe
  k.box(186, 184, 80, 78, '#0b1214').box(190, 188, 72, 70, '#3b3b3f').box(196, 194, 60, 58, '#14232a').oval(226, 224, 14, 14, '#a39f96').oval(226, 224, 10, 10, '#3b3b3f').box(225, 212, 2, 7, '#fff4d6').box(244, 220, 9, 4, '#c9a24b').box(192, 260, 10, 6, '#0b1214').box(250, 260, 10, 6, '#0b1214');
  k.box(200, 196, 20, 11, '#fff4d6').text('NO', 210, 205, 8, '#8f2f27', 'center');
  // shelf of blanks, tape machine on a table, the wire
  k.box(296, 130, 88, 5, '#c08e56');
  for (let i = 0; i < 11; i++) for (const y of [84, 107]) k.box(299 + i * 7.5, y, 6, 21, '#d8d2c4').box(300 + i * 7.5, y + 4, 4, 9, ['#5a7fae', '#8f2f27', '#c9a24b'][(i + y) % 3]);
  k.box(284, 208, 104, 7, '#c08e56').box(290, 215, 6, 47, '#4a3020').box(376, 215, 6, 47, '#4a3020').box(296, 204, 80, 5, '#8f2f27');
  k.box(292, 168, 88, 36, '#3b3b3f').box(295, 171, 82, 22, '#a39f96').box(312, 174, 44, 16, '#0b1214').oval(323, 182, 5, 5, '#d8d2c4').oval(345, 182, 5, 5, '#d8d2c4').box(364, 175, 9, 9, '#f2dfaa').line(368, 183, 371, 177, '#8f2f27');
  for (let i = 0; i < 5; i++) k.box(300 + i * 12, 196, 9, 5, i ? '#d8d2c4' : '#c4472e');
  k.line(380, 196, 392, 206, '#0b1214').line(392, 206, 392, 266, '#0b1214');
  // ship's wheel, and a hat that gets brushed
  for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 4; k.line(460, 196, 460 + Math.cos(a) * 58, 196 + Math.sin(a) * 58, '#6e4a2e', 5); }
  k.ctx.strokeStyle = '#c08e56'; k.ctx.lineWidth = 7; k.ctx.beginPath(); k.ctx.arc(460, 196, 42, 0, Math.PI * 2); k.ctx.stroke();
  k.oval(460, 196, 11, 11, '#c9a24b').oval(460, 196, 5, 5, '#6e4a2e').box(454, 236, 12, 28, '#4a3020');
  k.poly('#fff4d6', [474, 142], [480, 130], [510, 130], [516, 142]).box(476, 142, 38, 6, '#1d2a4a').box(492, 136, 6, 6, '#c9a24b').box(472, 148, 30, 3, '#0b1214');
  // the stairs down
  k.box(540, 114, 78, 150, '#2a1c14').box(548, 122, 62, 140, '#0b1214').text('DOWN', 579, 110, 9, '#f2dfaa', 'center');
  for (let i = 0; i < 6; i++) k.box(552 + i * 4, 250 - i * 12, 54 - i * 8, 4, '#96693e');
  k.line(552, 180, 578, 236, '#c9a24b', 3).glow(60, 150, 130, '#fff4d6', 0.25);
}

// Front of house: the town's idea of these people. The hat came out of a catalog.
export function indian_village(k, w) {
  k.fade(0, 0, w, 240, '#5a7fae', '#93b5d1', '#f2dfaa');
  for (const [x, y, s] of [[260, 50, 1.2], [700, 36, 1], [900, 70, 0.8]]) k.oval(x, y, 60 * s, 11 * s, '#fff4d6').oval(x + 24 * s, y - 8 * s, 34 * s, 11 * s, '#fff4d6');
  k.trees(0, w, 252, 84, '#5f8f5e', 61).trees(0, w, 256, 52, '#3f6b4f', 17);
  // the cut: straight, bare, and nothing in it
  k.poly('#93b5d1', [902, 150], [918, 150], [932, 256], [872, 256]).poly('#c08e56', [906, 214], [914, 214], [936, 262], [868, 262]);
  k.ground(0, 254, w, 106, '#c08e56', '#96693e', '#e0b97e', 37).box(0, 262, w, 2, '#96693e');
  // the statue
  k.box(76, 244, 76, 20, '#a39f96').box(76, 244, 76, 3, '#d8d2c4').box(92, 168, 18, 78, '#96693e').box(116, 168, 18, 78, '#96693e').poly('#f2dfaa', [86, 112], [140, 112], [138, 178], [88, 178]).box(112, 114, 2, 62, '#c08e56').box(86, 164, 54, 5, '#c4472e').box(92, 118, 4, 40, '#fff4d6').box(96, 172, 3, 70, '#c08e56').box(120, 172, 3, 70, '#c08e56');
  k.line(138, 118, 156, 92, '#c08e56', 10).line(156, 92, 154, 68, '#c08e56', 9).oval(154, 62, 7, 8, '#c08e56').box(149, 76, 12, 6, '#c9a24b').box(159, 81, 3, 14, '#c9a24b').box(163, 80, 2, 10, '#c9a24b').line(88, 118, 82, 160, '#f2dfaa', 10).box(77, 158, 10, 9, '#c08e56');
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12); k.line(113, 92, 113 + Math.cos(a) * 36, 92 + Math.sin(a) * 36, i % 2 ? '#c4472e' : '#fff4d6', 7); }
  k.oval(113, 94, 14, 17, '#c08e56').box(99, 82, 28, 5, '#2f4a7a').box(106, 92, 4, 3, '#2a1c14').box(117, 92, 4, 3, '#2a1c14').box(108, 103, 11, 2, '#5a1f1f');
  // plywood teepees, painted on the highway side
  for (const [x, s, c] of [[216, 0.82, '#e8795a'], [278, 1, '#c9a24b'], [338, 0.78, '#5a7fae']]) {
    for (const d of [-8, 0, 8]) k.line(x, 262 - 112 * s, x + d, 262 - 128 * s, '#4a3020', 2);
    k.poly('#f2dfaa', [x - 34 * s, 262], [x, 262 - 118 * s], [x + 34 * s, 262]).poly('#d8d2c4', [x + 34 * s, 262], [x, 262 - 118 * s], [x + 42 * s, 258]).poly('#4a3020', [x - 9 * s, 262], [x, 262 - 44 * s], [x + 9 * s, 262]);
    for (let i = -2; i < 3; i++) k.poly(c, [x + i * 9 * s - 5 * s, 262 - 52 * s], [x + i * 9 * s, 262 - 61 * s], [x + i * 9 * s + 5 * s, 262 - 52 * s]);
  }
  // photo board: no faces
  k.box(392, 156, 66, 104, '#4a3020').box(395, 159, 60, 98, '#93b5d1').box(395, 230, 60, 27, '#8fb27a').box(395, 159, 60, 13, '#fff4d6').text('YOUR PICTURE!', 425, 168, 7, '#8f2f27', 'center');
  for (const [x, c] of [[411, '#96693e'], [440, '#e0b97e']]) k.poly(c, [x - 12, 254], [x - 9, 206], [x + 9, 206], [x + 12, 254]).oval(x, 194, 10, 12, c).oval(x, 194, 7, 9, '#0b1214');
  // the shop
  k.box(470, 158, 300, 104, '#c08e56').box(462, 150, 316, 10, '#5a1f1f').box(470, 252, 300, 10, '#6e4a2e');
  for (let y = 172; y < 252; y += 12) k.box(470, y, 300, 1, '#96693e');
  k.line(570, 192, 570, 152, '#0b1214').line(570, 152, 486, 96, '#0b1214').box(496, 104, 250, 46, '#4a3020').box(500, 108, 242, 38, '#f2dfaa').text('CHIEF BLUE HERON\'S', 621, 122, 11, '#8f2f27', 'center', 'Georgia, serif').text('"AUTHENTIC" INDIAN VILLAGE', 621, 138, 11, '#2a1c14', 'center', 'Georgia, serif');
  k.box(552, 188, 96, 58, '#4a3020').box(556, 192, 88, 50, '#14232a').box(556, 232, 88, 4, '#96693e').box(560, 212, 26, 20, '#3b3b3f').box(563, 215, 17, 13, '#93b5d1').line(572, 212, 566, 200, '#a39f96').line(572, 212, 580, 200, '#a39f96');
  for (let i = 0; i < 5; i++) k.box(594 + i * 10, 220, 6, 12, ['#c4472e', '#c9a24b', '#5a7fae', '#e8795a', '#c3d19a'][i]);
  // broom, coffee can, ice chest, curtain
  k.line(486, 194, 486, 250, '#e0b97e', 3).box(476, 250, 20, 9, '#8f2f27');
  k.box(525, 228, 4, 34, '#4a3020').box(518, 208, 18, 21, '#c4472e').box(518, 208, 18, 4, '#d8d2c4').box(524, 209, 6, 1, '#0b1214').box(521, 216, 12, 7, '#fff4d6');
  k.box(660, 226, 48, 36, '#d8d2c4').box(660, 240, 48, 1, '#a39f96').text('ICE', 684, 253, 11, '#2f4a7a', 'center').poly('#fff4d6', [660, 226], [664, 210], [710, 210], [708, 226]).box(664, 224, 40, 3, '#3b3b3f').line(700, 226, 702, 213, '#6e4a2e', 2);
  k.box(712, 190, 48, 72, '#4a3020').box(716, 196, 40, 66, '#8f2f27');
  for (let i = 0; i < 6; i++) k.box(719 + i * 7, 196, 2, 66, '#5a1f1f');
  k.box(728, 214, 18, 10, '#fff4d6').box(731, 218, 12, 1, '#6b6a68');
  // marker post
  k.box(901, 184, 7, 78, '#fff4d6').box(899, 178, 11, 9, '#e8795a').box(890, 196, 30, 22, '#c9a24b').box(893, 200, 24, 2, '#2a1c14').box(893, 205, 24, 2, '#2a1c14').box(893, 210, 16, 2, '#2a1c14');
}

// Backstage: a family's porch. Nothing from the shop is allowed back here.
export function village_porch(k, w) {
  k.fade(0, 0, w, 220, '#93b5d1', '#d8d2c4', '#f2dfaa').trees(380, w - 380, 190, 84, '#5f8f5e', 27).trees(380, w - 380, 194, 50, '#3f6b4f', 9);
  k.poly('#d8d2c4', [586, 112], [598, 112], [614, 192], [570, 192]).poly('#c08e56', [588, 160], [596, 160], [616, 198], [568, 198]);
  k.ground(380, 190, w - 380, 74, '#8fb27a', '#5f8f5e', '#c3d19a', 13);
  for (let i = 0; i < 7; i++) k.box(474 + i * 13, 194 - (i % 3) * 3, 2, 14 + (i % 3) * 3, '#96693e').oval(475 + i * 13, 196, 4, 6, '#3f6b4f').oval(476 + i * 13, 200, 2, 2, '#c4472e');
  k.line(392, 150, 470, 154, '#fff4d6').box(404, 151, 14, 20, '#fff4d6').box(424, 152, 18, 16, '#5a7fae').box(448, 153, 12, 22, '#e0b97e');
  k.box(540, 182, 24, 14, '#fff4d6').box(546, 184, 2, 12, '#a39f96').box(554, 184, 2, 12, '#a39f96');
  // house wall, screen door
  k.box(0, 0, 384, 262, '#c3d19a');
  for (let y = 40; y < 258; y += 11) k.box(0, y, 384, 1, '#8fb27a');
  k.box(0, 254, 384, 8, '#5f8f5e').box(340, 108, 44, 154, '#fff4d6').box(345, 114, 34, 146, '#6b6a68').box(345, 182, 34, 4, '#fff4d6').box(373, 190, 3, 6, '#c9a24b');
  // roof, posts, rail
  k.box(0, 0, w, 36, '#96693e').box(0, 34, w, 5, '#4a3020');
  for (let x = 0; x < w; x += 40) k.box(x, 0, 2, 34, '#6e4a2e');
  for (const x of [390, 632]) k.box(x, 38, 8, 226, '#fff4d6').box(x + 6, 38, 2, 226, '#d8d2c4');
  k.box(396, 214, w - 396, 5, '#fff4d6');
  for (let x = 404; x < w; x += 12) k.box(x, 219, 3, 44, '#fff4d6');
  k.planks(0, 262, w, 98, '#a39f96', '#6b6a68', 29);
  // television on a cabinet, foil on the ears
  k.box(54, 192, 80, 66, '#6e4a2e').box(58, 196, 54, 44, '#2a1c14').box(62, 200, 46, 36, '#1f3a3f').box(116, 200, 14, 34, '#4a3020').oval(123, 208, 4, 4, '#c9a24b').oval(123, 220, 4, 4, '#c9a24b').box(58, 258, 5, 8, '#2a1c14').box(125, 258, 5, 8, '#2a1c14');
  k.box(88, 187, 14, 6, '#3b3b3f').line(93, 188, 74, 156, '#a39f96', 2).line(97, 188, 114, 152, '#a39f96', 2).oval(74, 157, 6, 4, '#d8d2c4').oval(114, 154, 9, 3, '#fff4d6');
  // photograph; letter and envelope, no words on either
  k.box(150, 122, 34, 42, '#4a3020').box(153, 125, 28, 36, '#93b5d1').oval(164, 137, 5, 6, '#c28a68').poly('#8f2f27', [155, 161], [158, 144], [170, 144], [173, 161]).line(171, 148, 176, 134, '#6b6a68', 4);
  k.box(192, 128, 18, 28, '#f2dfaa').box(194, 128, 2, 2, '#96693e').box(212, 134, 15, 10, '#fff4d6').box(223, 135, 3, 3, '#c4472e');
  for (let i = 0; i < 6; i++) k.box(195, 134 + i * 3, 12 - (i % 3) * 2, 1, '#96693e');
  // kitchen table and two of the chairs
  for (const [x, c] of [[214, '#5f8f5e'], [334, '#c9a24b']]) k.box(x, 200, 16, 32, c).box(x, 230, 18, 4, '#4a3020').box(x + 1, 234, 2, 28, '#4a3020').box(x + 13, 234, 2, 28, '#4a3020');
  k.box(228, 216, 108, 8, '#c4472e');
  for (let x = 228; x < 336; x += 12) k.box(x, 216, 6, 8, '#fff4d6');
  k.box(236, 224, 5, 38, '#6e4a2e').box(323, 224, 5, 38, '#6e4a2e').box(328, 208, 5, 8, '#fff4d6').box(329, 206, 3, 2, '#a39f96');
  // the chair, and the hat
  k.box(406, 194, 4, 68, '#96693e').box(452, 194, 4, 68, '#96693e').box(406, 194, 50, 5, '#96693e').box(410, 199, 42, 26, '#e0b97e').box(404, 230, 54, 5, '#96693e');
  for (let x = 414; x < 452; x += 6) k.box(x, 199, 1, 26, '#c08e56');
  k.oval(431, 229, 21, 4, '#f2dfaa').oval(431, 223, 11, 7, '#f2dfaa').box(420, 225, 23, 2, '#4a3020');
  // dishpan on a stand, a bottle cap on the rail
  k.box(476, 226, 50, 5, '#6e4a2e').box(480, 231, 4, 32, '#6e4a2e').box(518, 231, 4, 32, '#6e4a2e').poly('#fff4d6', [478, 212], [524, 212], [518, 227], [484, 227]).box(477, 210, 48, 3, '#2f4a7a').box(486, 207, 8, 4, '#c9a24b').box(508, 206, 12, 10, '#93b5d1').oval(536, 212, 3, 2, '#c9a24b').box(535, 211, 1, 1, '#fff4d6');
}

export function village_ice(k, open) {
  if (!open) return;
  k.oval(36, 34, 34, 4, '#93b5d1');
  for (const [x, y] of [[4, 16], [26, 16], [48, 16], [14, 2], [37, 2]]) k.box(x, y, 20, 17, '#d8d2c4').box(x + 1, y + 1, 18, 13, '#fff4d6').box(x + 4, y + 5, 12, 5, '#5a7fae').box(x + 7, y - 2, 6, 3, '#c4472e');
}

export function porch_plates(k, open) {
  if (open) for (const x of [12, 34, 56, 78]) k.oval(x, 12, 10, 4, '#fff4d6').oval(x, 11, 7, 2.6, '#8f2f27').oval(x + 1, 10, 3, 1.4, '#d8d2c4').line(x + 7, 12, x + 11, 8, '#a39f96');
}

// Thursday night at the Police Jury: a full room and one microphone.
export function jury_session(k, open) {
  if (!open) return;
  const skin = ['#5c3a2c', '#e8b088', '#c28a68', '#6e4a2e', '#e0b97e'];
  const wear = ['#2f4a7a', '#5a1f1f', '#d8d2c4', '#3f6b4f', '#6b6a68', '#8f2f27'];
  for (let i = 0; i < 9; i++) k.box(6 + i * 22, 24, 14, 34, wear[(i * 5 + 2) % 6]).oval(13 + i * 22, 17, 5, 7, skin[(i * 2) % 5]).box(8 + i * 22, 9, 10, 4, i % 3 ? '#0b1214' : '#a39f96');
  for (let i = 0; i < 7; i++) { const x = 14 + i * 27; k.box(x, 48, 18, 24, wear[(i * 5) % 6]).oval(x + 9, 41, 6, 7, skin[(i * 3 + 1) % 5]).box(x + 3, 33, 12, 4, i % 2 ? '#4a3020' : '#0b1214').box(x - 2, 62, 22, 14, '#3b3b3f').box(x - 1, 76, 2, 10, '#3b3b3f').box(x + 17, 76, 2, 10, '#3b3b3f'); }
  k.box(217, 42, 3, 78, '#a39f96').box(208, 119, 21, 4, '#3b3b3f').line(218, 42, 210, 36, '#a39f96', 2).oval(208, 35, 4, 4, '#14232a');
}
