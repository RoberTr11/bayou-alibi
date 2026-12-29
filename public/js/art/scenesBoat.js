// Placeholder paintings: the Lucky Delta Lady, saloon and top deck.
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
  // davit, winch, skiff on the river side. The counter is never legible here: only Remy reads it
  k.box(1126, 118, 8, 146, '#3b3b3f').line(1130, 122, 1176, 104, '#3b3b3f', 7).line(1176, 104, 1206, 118, '#3b3b3f', 7).line(1206, 118, 1206, 190, '#e0b97e', 2);
  k.line(1206, 160, 1166, 192, '#e0b97e', 1).line(1206, 160, 1244, 192, '#e0b97e', 1);
  k.poly('#5f8f5e', [1148, 190], [1262, 190], [1246, 214], [1162, 214]).box(1146, 187, 118, 5, '#c3d19a').line(1160, 188, 1238, 180, '#c08e56', 3).line(1172, 188, 1250, 181, '#c08e56', 3);
  k.box(1060, 236, 48, 28, '#3b3b3f').oval(1080, 224, 20, 18, '#6b6a68').oval(1080, 224, 13, 12, '#e0b97e').oval(1080, 224, 5, 5, '#2a1c14').line(1080, 224, 1058, 206, '#2a1c14', 4).box(1052, 200, 7, 10, '#c4472e').line(1092, 212, 1130, 124, '#e0b97e', 2);
  k.box(1094, 238, 18, 11, '#c9a24b').box(1096, 240, 14, 7, '#0b1214').box(1098, 242, 2, 3, '#a39f96').box(1102, 242, 2, 3, '#a39f96').box(1106, 242, 2, 3, '#a39f96').line(1066, 240, 1064, 250, '#d8d2c4').box(1058, 249, 14, 12, '#fff4d6').box(1060, 252, 10, 1, '#6b6a68').box(1060, 255, 10, 1, '#6b6a68');
}
