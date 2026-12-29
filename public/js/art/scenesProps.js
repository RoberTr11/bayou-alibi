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
