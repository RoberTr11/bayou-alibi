// Placeholder paintings of things that come and go. scenesDark.js hands them on, and it is full.

/** The sheriff's own pickup, backed in under the screen with the tailgate down. */
export function tailgate_truck(k, open) {
  if (!open) return;
  k.oval(74, 63, 70, 3, '#2a1c14');
  k.poly('#2f4a7a', [2, 50], [3, 32], [26, 28], [36, 10], [66, 10], [68, 28], [126, 28], [126, 50]).poly('#93b5d1', [32, 28], [40, 14], [50, 14], [50, 28]).box(53, 14, 11, 14, '#5a7fae');
  k.box(3, 38, 123, 3, '#d8d2c4').box(68, 28, 58, 2, '#1d2a4a').box(2, 33, 4, 5, '#fff4d6').box(0, 47, 8, 4, '#a39f96').box(56, 32, 6, 1, '#a39f96');
  k.box(126, 43, 34, 4, '#1d2a4a').box(126, 43, 34, 1, '#5a7fae').line(124, 30, 156, 43, '#a39f96');
  for (const x of [26, 100]) k.oval(x, 53, 11, 11, '#0b1214').oval(x, 53, 5, 5, '#a39f96');
  for (const x of [128, 134]) k.box(x, 34, 4, 9, '#4a3020').box(x + 1, 31, 2, 3, '#c9a24b'); // root beer, two
}

/** A borrowed three-tube video projector, on a hand truck, pointed up at the screen, so this is its back. */
export function tape_projector(k, open) {
  if (!open) return;
  k.oval(38, 56, 34, 3, '#2a1c14').line(0, 57, 16, 54, '#e8795a', 2);
  k.box(6, 50, 62, 4, '#c4472e').box(4, 12, 3, 42, '#c4472e').oval(16, 54, 5, 5, '#0b1214').oval(60, 54, 5, 5, '#0b1214');
  ['#c4472e', '#5f8f5e', '#5a7fae'].forEach((c, i) => k.glow(22 + i * 17, 12, 13, c, 0.7).oval(22 + i * 17, 18, 7, 7, '#0b1214').oval(22 + i * 17, 16, 5, 5, c));
  k.box(10, 18, 58, 32, '#3b3b3f').box(10, 18, 58, 4, '#6b6a68');
  for (let y = 25; y < 38; y += 3) k.box(14, y, 24, 1, '#0b1214');
  k.box(14, 42, 20, 5, '#fff4d6').box(16, 44, 16, 1, '#6b6a68').box(42, 26, 22, 9, '#14232a').box(44, 28, 12, 2, '#0b1214').box(59, 28, 3, 2, '#c4472e').line(52, 36, 44, 52, '#e8795a', 2);
}

/** The Thibodeaux roof, painted over the tarp in plant_row. Both of these cover the whole house front. */
const roof = (k, c) => k.poly(c, [0, 38], [22, 0], [118, 0], [140, 38]);

export function shingle_bundle(k, open) {
  if (!open) return;
  roof(k, '#6e4a2e');
  for (let y = 6; y < 34; y += 6) { const x = 22 - y * 0.58; k.box(x, y, 140 - x * 2, 1, '#4a3020'); for (let i = x + 4 + (y % 4) * 2; i < 138 - x; i += 9) k.box(i, y, 1, 6, '#4a3020'); }
  k.box(12, 108, 24, 11, '#6e4a2e').box(12, 111, 24, 1, '#4a3020').box(12, 115, 24, 1, '#4a3020').box(18, 107, 8, 5, '#fff4d6');
}

export function porch_bricks(k, open) {
  if (!open) return;
  roof(k, '#6b6a68').poly('#14232a', [62, 12], [80, 10], [86, 22], [70, 26]).line(60, 14, 72, 28, '#4a3020', 2);
  for (let i = 0; i < 4; i++) k.box(10 + i * 8, 113, 6, 4, '#8f2f27');
}

/** The Picayune's box, outside the bait shop. */
export function news_box(k, open) {
  if (!open) return;
  k.box(4, 24, 2, 13, '#3b3b3f').box(18, 24, 2, 13, '#3b3b3f').box(1, 4, 22, 22, '#2f4a7a').box(1, 4, 22, 2, '#5a7fae').box(4, 9, 16, 12, '#fff4d6').box(6, 11, 12, 2, '#3b3b3f').box(6, 15, 5, 4, '#a39f96').box(13, 15, 5, 1, '#a39f96').box(13, 17, 5, 1, '#a39f96').box(8, 0, 8, 4, '#c9a24b');
}

/** Tolliver's golf cart, facing left, for the rehearsal. */
export function golf_cart(k, open) {
  if (!open) return;
  k.oval(42, 58, 38, 3, '#6e4a2e').box(12, 2, 60, 5, '#fff4d6').box(12, 7, 60, 1, '#a39f96');
  for (let x = 13; x < 72; x += 4) k.box(x, 8, 2, 3, '#c4472e');
  k.line(18, 7, 14, 32, '#a39f96', 2).line(68, 7, 68, 34, '#a39f96', 2).poly('#fff4d6', [2, 50], [3, 36], [14, 30], [24, 32], [28, 44], [42, 44], [42, 32], [78, 32], [80, 50]).box(2, 48, 78, 3, '#a39f96');
  k.box(42, 28, 24, 6, '#5a1f1f').box(62, 16, 5, 16, '#5a1f1f').line(24, 32, 32, 24, '#3b3b3f', 2).box(29, 22, 7, 2, '#0b1214').text('B.J.T.', 60, 44, 8, '#c9a24b', 'center', 'Georgia, serif').box(70, 25, 9, 7, '#6b6a68').box(71, 26, 7, 1, '#d8d2c4');
  for (const x of [16, 66]) k.oval(x, 51, 8, 8, '#0b1214').oval(x, 51, 3, 3, '#d8d2c4');
}

/** One of Tad's hives, passing for bunting. */
export function stand_hive(k, open) {
  if (!open) return;
  k.oval(13, 38, 12, 2, '#6e4a2e').box(3, 11, 20, 27, '#fff4d6').box(3, 20, 20, 1, '#a39f96').box(3, 29, 20, 1, '#a39f96').box(1, 8, 24, 4, '#a39f96').box(9, 34, 8, 2, '#2a1c14');
  k.box(11, 12, 4, 22, '#c4472e').oval(9, 7, 4, 3, '#c4472e').oval(17, 7, 4, 3, '#c4472e').box(20, 3, 2, 2, '#c9a24b').box(3, 1, 2, 2, '#c9a24b');
}

/** The Mayor's box, under the old oak. */
export function bunting_box(k, open) {
  if (!open) return;
  k.oval(16, 24, 15, 2, '#6e4a2e').box(1, 7, 30, 17, '#c08e56').box(1, 7, 30, 2, '#e0b97e').box(28, 9, 3, 15, '#96693e').box(3, 11, 24, 8, '#fff4d6').text('BUNTING', 15, 17, 6, '#2a1c14', 'center');
  ['#c4472e', '#fff4d6', '#2f4a7a', '#fff4d6', '#c4472e'].forEach((c, i) => k.oval(6 + i * 5, 6, 3, 3, c));
}

/** The payphone behind the tent, on its light pole. */
export function light_pole(k, open) {
  if (!open) return;
  k.oval(14, 153, 10, 2, '#6e4a2e').box(12, 6, 4, 147, '#6e4a2e').box(12, 6, 1, 147, '#96693e').box(4, 4, 16, 3, '#3b3b3f').oval(6, 9, 4, 3, '#f2dfaa');
  k.box(3, 72, 22, 34, '#2f4a7a').box(3, 72, 22, 3, '#5a7fae').box(6, 78, 16, 25, '#3b3b3f').box(7, 80, 4, 18, '#0b1214').box(13, 80, 8, 3, '#d8d2c4');
  for (let i = 0; i < 9; i++) k.box(13 + (i % 3) * 3, 86 + Math.floor(i / 3) * 3, 2, 2, '#d8d2c4');
  k.line(9, 98, 12, 112, '#a39f96').line(12, 112, 17, 103, '#a39f96');
}

/** The order of exercises, on the courthouse wall in the Square. */
export function exercises(k, open) {
  if (!open) return;
  k.box(1, 1, 20, 30, '#a39f96').box(2, 2, 18, 28, '#fff4d6').box(5, 5, 12, 2, '#c4472e');
  for (let y = 10; y < 22; y += 3) k.box(4, y, 13, 1, '#6b6a68');
  k.box(4, 24, 6, 1, '#a39f96').box(11, 25, 7, 1, '#2f4a7a').line(20, 3, 22, 26, '#d8d2c4').box(21, 25, 2, 7, '#c9a24b');
}
