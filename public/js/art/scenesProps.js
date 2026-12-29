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
