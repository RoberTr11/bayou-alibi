// Placeholder people: one small parametric figure for sprites, one bust for portraits.
import { canvas, brush } from './kit.js';
import { snap } from './palette.js';

export const FRAME = { w: 64, h: 96 };
const mix = (hex, by) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + by)).toString(16).padStart(2, '0')).join('')}`;

// pose: 0 stand, 1 step, 2 step other way
function figure(k, s, pose, ox, base) {
  const big = s.giant ? 1.45 : 1;
  const u = (n) => n * big;
  const w = s.wide ? 24 : 19;
  const cx = ox + 32;
  const dark = mix(s.top, -38);
  const outline = '#0b1214';
  const headY = base - u(s.giant ? 48 : 66);
  const top = headY + u(14);
  const hip = top + u(24);
  const box = (x, y, bw, bh, c) => k.box(x, y, bw, bh, c);
  if (s.giant) { // Gideon sits: the bunk is a joke
    box(cx - u(12), hip - 2, u(36), u(9), s.legs); box(cx + u(20), hip - 6, u(7), u(13), '#2a1c14');
    box(cx - u(12), hip + u(5), u(36), 2, mix(s.legs, -30));
  } else if (s.skirt) {
    k.poly(s.legs, [cx - 9, hip - 2], [cx + 8, hip - 2], [cx + 12, base - 13], [cx - 13, base - 13]);
    const d = [0, 4, -4][pose];
    box(cx - 6 + d, base - 13, 4, 11, s.skin); box(cx + 3 - d, base - 13, 4, 11, s.skin);
    box(cx - 7 + d, base - 3, 7, 3, outline); box(cx + 2 - d, base - 3, 7, 3, outline);
  } else if (s.sits) { // on a tailgate, boots off the ground
    box(cx - 7, hip - 3, 19, 8, s.legs); box(cx + 5, hip + 3, 7, 15, mix(s.legs, -24)); box(cx + 4, hip + 17, 11, 4, outline);
  } else {
    const d = [0, 6, -5][pose];
    k.poly(mix(s.legs, -24), [cx - 7, hip - 2], [cx + 1, hip - 2], [cx + 1 - d, base - 2], [cx - 6 - d, base - 2]);
    k.poly(s.legs, [cx - 2, hip - 2], [cx + 7, hip - 2], [cx + 6 + d, base - 2], [cx - 1 + d, base - 2]);
    box(cx - 7 - d, base - 4, 9, 4, outline); box(cx - 1 + d, base - 4, 10, 4, outline);
  }
  // body
  k.poly(s.top, [cx - u(w / 2), top + 3], [cx - u(w / 2 - 3), top], [cx + u(w / 2 - 3), top], [cx + u(w / 2), top + 3], [cx + u(w / 2 - 1), hip], [cx - u(w / 2 - 1), hip]);
  box(cx - u(w / 2), top + 3, u(4), u(20), dark);
  if (s.top === '#fff4d6') box(cx + 3, top + 1, 2, u(12), '#8f2f27');
  if (s.cravat) k.oval(cx + 4, top + 3, 5, 3, '#e0527a');
  if (s.ribbons) for (let i = 0; i < 6; i++) box(cx - 8 + (i % 3) * 3, top + 6 + (i > 2) * 3, 3, 2, ['#c4472e', '#fff4d6', '#2f4a7a', '#c9a24b', '#5f8f5e', '#c4472e'][i]);
  if (s.ghost) box(cx + 2, top, 2, u(23), '#c3d19a');
  if (s.hat === 'sheriff') k.oval(cx + 3, top + 8, 2.5, 2.5, '#f2dfaa');
  const swing = [0, 3, -3][pose];
  box(cx + u(1) + swing, top + u(4), u(6), u(17), mix(s.top, 14)); box(cx + u(1) + swing, top + u(20), u(6), u(5), s.skin);
  if (s.cane) { box(cx + 13, top + 19, 3, base - top - 20, s.cane === '#c9a24b' ? '#2a1c14' : s.cane); box(cx + 10, top + 16, 9, 4, s.cane === '#c9a24b' ? '#d8d2c4' : s.cane); if (s.cane === '#c9a24b') box(cx + 16, top + 17, 1, 1, '#c4472e'); }
  if (s.cravat) { box(cx + 11, top + 14, 2, 30, '#2a1c14'); box(cx + 10, top + 12, 4, 4, '#d8d2c4'); }
  if (s.bag) box(cx - 17, hip + 6, 15, 10, '#2a1c14');
  // head
  box(cx - u(3), top - u(4), u(7), u(5), mix(s.skin, parseInt(s.skin.slice(1, 3), 16) < 0x80 ? -14 : -30));
  k.poly(s.skin, [cx - u(7), headY], [cx + u(7), headY - 1], [cx + u(8), headY + u(9)], [cx + u(4), headY + u(13)], [cx - u(5), headY + u(12)], [cx - u(8), headY + u(6)]);
  k.poly(s.hair, [cx - u(9), headY + u(8)], [cx - u(9), headY - u(1)], [cx - u(4), headY - u(5)], [cx + u(6), headY - u(4)], [cx + u(8), headY + u(1)], [cx - u(2), headY + u(2)], [cx - u(4), headY + u(9)]);
  if (s.skirt && !s.hat) box(cx - 10, headY + 2, 5, 17, s.hair);
  box(cx + u(3), headY + u(5), u(1.4), u(2), outline); box(cx + u(8), headY + u(6), u(1.4), u(2), s.skin);
  if (s.glasses) { box(cx + 1, headY + 4, 6, 1, outline); box(cx + 1, headY + 8, 6, 1, outline); box(cx - 6, headY + 5, 7, 1, outline); }
  if (s.hat === 'cap') { box(cx - 8, headY - 5, 15, 5, mix(s.top, -20)); box(cx + 5, headY - 1, 8, 2, mix(s.top, -20)); }
  if (s.hat === 'planter') { box(cx - 14, headY - 1, 29, 3, '#fff4d6'); box(cx - 8, headY - 8, 16, 8, '#fff4d6'); box(cx - 8, headY - 3, 16, 2, '#8f2f27'); box(cx + 8, headY + 9, 6, 2, '#4a3020'); box(cx + 13, headY + 9, 2, 2, '#e8795a'); }
  if (s.hat === 'sheriff') { box(cx - 13, headY - 1, 27, 3, '#4a3020'); box(cx - 7, headY - 8, 14, 7, '#4a3020'); box(cx - 1, headY + 9, 8, 2, s.hair); }
  if (s.hat === 'scarf') { k.poly('#c9a24b', [cx - 9, headY + 2], [cx - 8, headY - 5], [cx + 6, headY - 5], [cx + 8, headY], [cx - 2, headY + 1], [cx - 12, headY + 12]); }
}

export function paintSprite(s) {
  const [c, ctx] = canvas(FRAME.w * 3, FRAME.h);
  const k = brush(ctx);
  for (let i = 0; i < 3; i++) figure(k, s, i, i * FRAME.w, FRAME.h - 2);
  snap(ctx, c.width, c.height, 0);
  // one-pixel dark outline so people read against busy backdrops
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const a = (x, y) => (x < 0 || y < 0 || x >= c.width || y >= c.height ? 0 : img.data[(y * c.width + x) * 4 + 3]);
  ctx.fillStyle = s.ghost ? '#2b4a45' : '#0b1214';
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) ctx.fillRect(x, y, 1, 1);
  return c;
}

export function paintPortrait(s, mood = 'calm') {
  const [c, ctx] = canvas(72, 72);
  const k = brush(ctx);
  const deep = parseInt(s.skin.slice(1, 3), 16) < 0x80; // darker skin needs a gentler shadow
  const shade = mix(s.skin, deep ? -14 : -34);
  k.fade(0, 0, 72, 72, s.ghost ? '#1f3a3f' : '#4a3020', s.ghost ? '#14232a' : '#2a1c14').glow(20, 16, 46, s.ghost ? '#8fb27a' : '#e0b97e', 0.35);
  const j = s.wide || s.giant ? 5 : 0;
  k.poly(s.top, [4 - j, 72], [9 - j, 58], [26, 51], [46, 51], [63 + j, 58], [68 + j, 72]).poly(mix(s.top, -30), [4, 72], [9, 58], [22, 53], [20, 72]);
  if (s.top === '#fff4d6') k.poly('#d8d2c4', [28, 52], [36, 72], [44, 52]).poly('#8f2f27', [33, 56], [39, 56], [38, 72], [34, 72]);
  if (s.ghost) k.poly('#c3d19a', [29, 52], [36, 64], [43, 52]).line(36, 64, 36, 72, '#c3d19a', 2);
  if (s.skirt && !s.hat) { // long hair falls behind the shoulders, never under the chin
    k.oval(36, 24, 20, 19, s.hair).poly(s.hair, [16, 24], [24, 24], [25, 50], [15, 58], [11, 50]).poly(s.hair, [56, 24], [48, 24], [47, 50], [57, 58], [61, 50]);
  }
  k.box(29, 44, 14, 12, shade);
  if (s.cravat) k.poly('#e0527a', [27, 51], [45, 51], [40, 63], [32, 63]);
  k.oval(36, 30, 15 + j / 2, 18, s.skin).poly(shade, [21 - j / 2, 30], [25, 44], [32, 48], [27, 30]).oval(36, 41, 11 + j / 2, 8, s.skin);
  k.poly(s.hair, [20 - j / 2, 30], [19 - j / 2, 17], [28, 9], [44, 9], [53 + j / 2, 17], [52 + j / 2, 27], [48, 19], [30, 19], [24, 23]);
  const tired = mood === 'sad';
  const y = 29;
  for (const x of [29, 43]) {
    k.box(x - 3, y, 6, 4, '#fff4d6').box(x - (mood === 'hard' ? 0 : 1), y, 3, 4, s.ghost ? '#2b4a45' : '#14232a');
    if (tired) k.box(x - 3, y, 6, 1, shade);
  }
  const brow = s.hair === '#0b1214' ? '#0b1214' : mix(s.hair, -26);
  if (mood === 'hard') k.line(25, 24, 33, 27, brow, 2).line(47, 24, 39, 27, brow, 2);
  else if (tired) k.line(25, 26, 33, 23, brow, 2).line(47, 26, 39, 23, brow, 2);
  else k.line(25, 25, 33, 24, brow, 2).line(47, 25, 39, 24, brow, 2);
  k.box(35, 31, 3, 6, shade);
  if (mood === 'hard') k.box(30, 42, 12, 2, '#5a1f1f');
  else if (tired) k.box(31, 43, 10, 2, '#5a1f1f').box(30, 44, 2, 2, '#5a1f1f').box(40, 44, 2, 2, '#5a1f1f');
  else k.box(31, 42, 10, 2, '#5a1f1f').box(30, 41, 2, 2, '#5a1f1f').box(40, 41, 2, 2, '#5a1f1f');
  if (s.glasses) for (const x of [29, 43]) k.box(x - 5, y - 2, 10, 1, '#0b1214').box(x - 5, y + 6, 10, 1, '#0b1214').box(x - 5, y - 2, 1, 9, '#0b1214').box(x + 4, y - 2, 1, 9, '#0b1214').box(34, y, 4, 1, '#0b1214');
  if (s.hat === 'cap') k.poly(mix(s.top, -20), [19, 19], [22, 7], [36, 3], [50, 7], [53, 19]).box(17, 18, 38, 3, mix(s.top, -45));
  if (s.hat === 'planter') k.poly('#fff4d6', [22, 14], [25, 1], [47, 1], [50, 14]).box(22, 11, 28, 4, '#8f2f27').oval(36, 16, 32, 4, '#f2dfaa').box(43, 42, 12, 3, '#4a3020').box(54, 42, 2, 3, '#e8795a');
  if (s.hat === 'sheriff') k.poly('#6e4a2e', [23, 14], [26, 2], [36, 5], [46, 2], [49, 14]).oval(36, 16, 29, 4, '#4a3020').box(30, 38, 12, 3, s.hair);
  if (s.hat === 'scarf') k.poly('#c9a24b', [18, 25], [20, 9], [36, 3], [52, 9], [54, 25], [44, 17], [28, 17]).box(22, 14, 28, 2, '#c4472e').oval(18, 38, 2, 4, '#c9a24b').oval(54, 38, 2, 4, '#c9a24b');
  if (s.giant) k.box(41, 42, 3, 3, '#c4472e');
  if (s.hair === '#6b6a68') for (let i = 0; i < 18; i++) k.box(28 + (i * 7) % 17, 40 + (i * 5) % 8, 1, 1, '#a39f96');
  snap(ctx, 72, 72, 6);
  return c;
}

export function paintItem(icon) {
  const [c, ctx] = canvas(32, 32);
  const k = brush(ctx);
  if (icon.startsWith('key')) { const col = icon === 'key' ? '#96693e' : '#d8d2c4'; k.oval(9, 16, 7, 7, col).oval(9, 16, 3, 3, '#14232a').box(15, 14, 14, 4, col).box(23, 18, 3, 5, col).box(27, 18, 2, 4, col); }
  if (icon === 'oil') k.box(9, 11, 14, 18, '#c4472e').box(9, 16, 14, 7, '#f2dfaa').poly('#a39f96', [12, 11], [20, 11], [16, 5]).line(16, 6, 26, 2, '#a39f96', 2);
  if (icon === 'tape') k.box(3, 8, 26, 17, '#3b3b3f').box(5, 10, 22, 9, '#d8d2c4').oval(11, 14, 3, 3, '#14232a').oval(21, 14, 3, 3, '#14232a').box(6, 21, 4, 2, '#c4472e').box(12, 21, 4, 2, '#a39f96').box(18, 21, 4, 2, '#a39f96');
  if (icon === 'cards') k.box(3, 13, 26, 15, '#96693e').box(3, 13, 26, 3, '#6e4a2e').box(7, 6, 15, 10, '#fff4d6').box(10, 3, 15, 11, '#f2dfaa').box(12, 6, 10, 1, '#c4472e').box(12, 9, 10, 1, '#a39f96');
  if (icon === 'shell') k.line(8, 2, 16, 11, '#f2dfaa', 2).line(25, 2, 17, 11, '#f2dfaa', 2).oval(16, 19, 11, 9, '#96693e').oval(18, 18, 8, 6, '#c08e56').oval(19, 18, 4, 3, '#6e4a2e').poly('#e0b97e', [5, 20], [10, 14], [12, 26]);
  if (icon === 'hive') k.box(5, 11, 22, 17, '#fff4d6').box(5, 19, 22, 1, '#a39f96').box(3, 8, 26, 4, '#a39f96').box(12, 25, 8, 2, '#2a1c14').box(24, 4, 2, 2, '#c9a24b').box(7, 3, 2, 2, '#c9a24b');
  if (icon === 'jar') k.box(8, 9, 16, 19, '#93b5d1').box(10, 15, 12, 12, '#c9a24b').box(7, 5, 18, 5, '#c4472e').box(10, 11, 2, 14, '#fff4d6');
  if (icon === 'loupe') k.line(20, 9, 28, 3, '#6e4a2e', 2).line(28, 3, 29, 13, '#6e4a2e', 2).oval(14, 18, 11, 11, '#a39f96').oval(14, 18, 9, 9, '#3b3b3f').oval(14, 18, 7, 7, '#93b5d1').box(10, 13, 3, 5, '#fff4d6').box(18, 21, 2, 2, '#fff4d6');
  snap(ctx, 32, 32, 0);
  return c;
}
