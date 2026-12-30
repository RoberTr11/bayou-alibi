// Animated film cards. Each is (k, t seconds) => paint one 640x360 frame. Placeholder until real art exists.
import { rng } from './kit.js';
import { lady } from './scenesDark.js';
import { RUN_CARDS } from './cardsRun.js';
import { PAGE_CARDS } from './cardsPage.js';
import { TULSA_CARDS } from './cardsTulsa.js';
import { TRIAL_CARDS } from './cardsTrial.js';
import { RIVER_CARDS } from './cardsRiver.js';
import { BAR_CARDS } from './cardsBar.js';
import { DUSK_CARDS } from './cardsDusk.js';

const W = 640;
const H = 360;

function rain(k, t, n = 110) {
  const r = rng(41);
  for (let i = 0; i < n; i++) {
    const sp = 320 + r() * 260;
    const y = (r() * H + t * sp) % (H + 30) - 20;
    const x = (r() * (W + 80) - t * 50 + 8000) % (W + 40) - 20;
    k.line(x, y, x - 2, y + 11, '#5a7fae', 1);
  }
}

function pier(k, t) {
  k.fade(0, 0, W, 190, '#0b1214', '#14232a', '#1d2a4a').trees(0, W, 172, 40, '#0b1214', 6).fade(0, 170, W, 90, '#1d2a4a', '#0b1214');
  lady(k, 372, 116, 0.7);
  if (Math.sin(t * 21) > 0.93) k.box(400, 92, 120, 16, '#0b1214');
  for (let i = 0; i < 12; i++) k.box(396 + ((i * 53) % 150) + Math.sin(t * 2 + i) * 5, 178 + i * 5, 26 + (i * 13) % 30, 1, '#e0527a');
  k.planks(0, 246, W, 114, '#4a3020', '#2a1c14', 6).box(0, 242, W, 5, '#6e4a2e');
  for (let x = 20; x < W; x += 104) k.box(x, 200, 12, 48, '#2a1c14').box(x, 200, 3, 48, '#4a3020');
}

function runner(k, x, y, t, fast) {
  const s = Math.sin(t * (fast ? 17 : 9));
  k.poly('#5f8f5e', [x - 9, y - 44], [x + 7, y - 46], [x + 9, y - 20], [x - 8, y - 20]).box(x - 5, y - 60, 13, 14, '#e0b97e').box(x - 6, y - 62, 13, 5, '#4a3020');
  k.box(x + 2, y - 55, 7, 1, '#0b1214').line(x, y - 21, x + 10 * s, y, '#3b3b3f', 5).line(x, y - 21, x - 10 * s, y, '#2a1c14', 5);
  k.line(x - 3, y - 40, x - 14, y - 26 + s * 4, '#3f6b4f', 5).box(x - 24, y - 30 + s * 3, 14, 11, '#96693e');
}

// The Police Jury office on Thursday night: the front of the room, then the backs of everybody's heads.
function hall(k) {
  k.fade(0, 0, W, 210, '#6e4a2e', '#c08e56', '#e0b97e').box(0, 210, W, 150, '#6e4a2e').box(0, 206, W, 5, '#4a3020');
  k.box(40, 60, 150, 92, '#4a3020').box(45, 65, 140, 82, '#fff4d6').box(52, 84, 50, 26, '#c4472e').box(110, 82, 66, 30, '#8fb27a').box(45, 122, 140, 14, '#5a7fae').box(108, 60, 8, 92, '#e0527a').oval(112, 62, 12, 7, '#e0527a');
  k.box(222, 186, 150, 56, '#4a3020').box(214, 180, 166, 8, '#c08e56').box(282, 150, 26, 32, '#5a7fae').oval(295, 140, 9, 11, '#e8b088').box(286, 128, 18, 7, '#96693e');
  k.box(196, 160, 3, 84, '#a39f96').line(197, 160, 208, 152, '#a39f96', 3).oval(210, 150, 5, 5, '#14232a').box(186, 242, 23, 4, '#3b3b3f');
}

function heads(k) {
  const r = rng(18);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) {
    const x = 8 + i * 52 + (row % 2) * 24 + r() * 8;
    const y = 268 + row * 34 + r() * 5;
    k.box(x - 17, y + 10, 34, 40, ['#5a1f1f', '#2f4a7a', '#3f6b4f', '#6b6a68', '#d8d2c4'][Math.floor(r() * 5)]).oval(x, y, 10, 12, ['#2a1c14', '#0b1214', '#a39f96', '#96693e', '#3b3b3f'][Math.floor(r() * 5)]).box(x - 19, y + 26, 38, 26, '#3b3b3f');
  }
}

// Claire's tape on the Drive-In screen. `show` paints the picture; the pickup-shaped hole is cut out of it after.
function screen(k, t, show) {
  k.fade(0, 0, W, 280, '#1d2a4a', '#5a3a5a', '#c4472e').trees(0, W, 300, 56, '#14232a', 3).box(0, 294, W, 66, '#2a1c14').box(150, 270, 10, 40, '#2a1c14').box(480, 270, 10, 40, '#2a1c14').box(62, 14, 516, 262, '#3b3b3f');
  k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(70, 22, 500, 246); k.ctx.clip();
  show();
  for (let y = 22; y < 268; y += 6) k.box(70, y, 500, 1, '#14232a');
  k.box(70, 22 + ((t * 40) % 246), 500, 3, '#d8d2c4');
  k.ctx.restore();
  k.poly('#5a3a5a', [218, 236], [226, 204], [250, 200], [264, 172], [308, 172], [318, 204], [370, 208], [374, 236], [356, 248], [334, 240], [262, 240], [242, 250]);
}

function quizFace(k, x, y, s, smile) {
  k.oval(x, y, 17 * s, 21 * s, '#e0b97e').poly('#4a3020', [x - 18 * s, y - 4 * s], [x - 16 * s, y - 20 * s], [x, y - 26 * s], [x + 16 * s, y - 20 * s], [x + 18 * s, y - 4 * s], [x + 10 * s, y - 14 * s], [x - 10 * s, y - 13 * s]);
  for (const d of [-7, 7]) k.box(x + d * s - 6 * s, y - 6 * s, 12 * s, 10 * s, '#0b1214').box(x + d * s - 5 * s, y - 5 * s, 10 * s, 8 * s, '#fff4d6').box(x + d * s - s, y - 3 * s, 3 * s, 4 * s, '#14232a');
  k.poly('#fff4d6', [x - 9 * s, y + 8 * s], [x + 9 * s, y + 8 * s], [x + 6 * s, y + (8 + 6 * smile) * s], [x - 6 * s, y + (8 + 6 * smile) * s]).box(x - 9 * s, y + 7 * s, 18 * s, 1.5 * s, '#5a1f1f');
}

export const CARDS = {
  ...RUN_CARDS,
  ...PAGE_CARDS,
  ...TULSA_CARDS,
  ...TRIAL_CARDS,
  ...RIVER_CARDS,
  ...BAR_CARDS,
  ...DUSK_CARDS,
  quiz_show(k, t) {
    screen(k, t, () => {
      k.fade(70, 22, 500, 246, '#2f4a7a', '#5a7fae').box(70, 226, 500, 42, '#4a3020');
      for (let i = 0; i < 22; i++) k.oval(82 + i * 23, 34, 5, 5, (i + Math.floor(t * 3)) % 2 ? '#f2dfaa' : '#c4472e');
      k.box(400, 60, 150, 66, '#1d2a4a').text('ST. JUDES BEND', 475, 98, 15, '#f2dfaa', 'center');
      k.box(462, 160, 34, 70, '#6b6a68').oval(479, 146, 12, 15, '#e8b088').box(467, 129, 24, 8, '#96693e').box(446, 176, 18, 12, '#fff4d6');
      for (const [x, c, h] of [[130, '#8f2f27', '#a39f96']]) k.box(x - 22, 130, 44, 60, c).oval(x, 114, 13, 16, '#c28a68').box(x - 13, 96, 26, 9, h).box(x - 40, 178, 80, 60, '#c9a24b');
      const b = Math.abs(Math.sin(t * 4)) * 3; // he can't keep still
      k.box(262, 122 - b, 64, 70, '#5f8f5e').box(290, 122 - b, 8, 60, '#fff4d6').box(244, 178, 104, 62, '#c9a24b').box(328, 166 - b, 9, 14, '#e0b97e').box(324, 176, 18, 5, '#c4472e');
      quizFace(k, 294, 94 - b, 1.3, 1);
    });
  },
  quiz_laugh(k, t) {
    screen(k, t, () => {
      k.fade(70, 22, 500, 246, '#2a1c14', '#5a1f1f');
      const r = rng(83);
      for (let row = 0; row < 4; row++) for (let i = 0; i < 11; i++) {
        const x = 78 + i * 48 + (row % 2) * 22; const y = 66 + row * 54 + Math.sin(t * 11 + i * 1.7 + row) * 4;
        k.box(x - 17, y + 14, 34, 40, ['#8f2f27', '#2f4a7a', '#c9a24b', '#3f6b4f', '#d8d2c4'][Math.floor(r() * 5)]).oval(x, y, 12, 15, ['#e8b088', '#c28a68', '#e0b97e', '#6e4a2e'][Math.floor(r() * 4)]).box(x - 12, y - 16, 24, 8, ['#2a1c14', '#96693e', '#a39f96'][Math.floor(r() * 3)]).oval(x, y + 6, 6, 4, '#5a1f1f').box(x - 7, y - 3, 4, 1, '#0b1214').box(x + 3, y - 3, 4, 1, '#0b1214');
      }
    });
  },
  quiz_smile(k, t) {
    screen(k, t, () => {
      k.fade(70, 22, 500, 246, '#2f4a7a', '#5a7fae').poly('#5f8f5e', [300, 268], [330, 214], [510, 214], [540, 268]).poly('#fff4d6', [396, 214], [444, 214], [420, 256]);
      quizFace(k, 420, 128, 3.6, Math.max(0.25, 1 - t * 0.07)); // it lasts longer than it should
    });
  },
  quiz_blue(k, t) { screen(k, t, () => k.box(70, 22, 500, 246, '#2f4a7a')); },
  pier_night(k, t) { pier(k, t); rain(k, t); },
  pier_runner(k, t) {
    pier(k, t);
    const fast = t > 3.4;
    const x = 90 + Math.min(t, 3.4) * 46 + Math.max(0, t - 3.4) * 128;
    runner(k, x, 306, t, fast);
    for (let i = 0; i < 9; i++) { const born = 1.2 + i * 0.42; if (t > born) { const bx = 80 + Math.min(born, 3.4) * 46 + Math.max(0, born - 3.4) * 128; const f = Math.min(1, (t - born) * 1.5); k.box(bx - f * 14, 276 + f * 38, 9, 6, '#fff4d6').box(bx - f * 14 + 2, 278 + f * 38, 5, 1, '#a39f96'); } }
    // one shadow behind him, and only one
    const sx = x - 120 - Math.max(0, 1.4 - t) * 60;
    k.poly('#0b1214', [sx - 46, 330], [sx + 22, 318], [sx + 40, 322], [sx + 30, 332], [sx - 40, 342]).line(sx + 28, 326, sx + 62, 316, '#0b1214', 3);
    if (Math.sin(t * 2.4) > 0) k.oval(sx - 40, 262, 1.6, 1.6, '#e8795a');
    rain(k, t);
  },
  black_water(k, t) {
    k.fade(0, 0, W, H, '#14232a', '#0b1214');
    for (let i = 0; i < 26; i++) k.box(((i * 97) % W) + Math.sin(t + i) * 12, 10 + i * 13, 30 + (i * 31) % 60, 1, i % 5 ? '#1f3a3f' : '#e0527a');
    const y = 120 + t * 15;
    const a = Math.sin(t * 1.3) * 10;
    k.poly('#f2dfaa', [250 + a, y], [390 + a, y + 8], [384 - a, y + 92], [244 - a, y + 84]);
    for (let i = 0; i < 3; i++) k.line(266 + a, y + 26 + i * 16, 362 + a - i * 16, y + 32 + i * 16, '#6b6a68', 2);
    const gy = 70 + t * 34;
    for (const dx of [0, 34]) { k.ctx.strokeStyle = '#a39f96'; k.ctx.lineWidth = 3; k.ctx.beginPath(); k.ctx.ellipse(430 + dx, gy + dx * 0.2, 13, 10, 0.3, 0, 7); k.ctx.stroke(); }
    k.line(443, gy + 2, 452, gy + 4, '#a39f96', 3);
    const gx = 540; if (t > 1.6 && t < 4.4) k.oval(gx, 40 + (t - 1.6) * 10, 2, 2, '#c4472e').glow(gx, 40 + (t - 1.6) * 10, 14, '#c4472e', 0.6);
  },
  title(k, t) {
    k.fade(0, 0, W, H, '#0b1214', '#14232a', '#1f3a3f').trees(0, W, 300, 90, '#0b1214', 12).box(0, 298, W, 62, '#0b1214');
    const on = t > 0.35 && !(t > 0.6 && t < 0.72);
    k.text('BAYOU ALIBI', W / 2, 178, 76, on ? '#e0527a' : '#5a1f1f', 'center', 'Georgia, serif');
    if (on) k.glow(W / 2, 152, 260, '#e0527a', 0.35);
    k.text('A MYSTERY FOR FOUR LIARS', W / 2, 214, 15, '#f2dfaa', 'center');
    for (let i = 0; i < 20; i++) k.box((i * 131 + Math.sin(t + i) * 14) % W, 306 + (i * 17) % 50, 24, 1, on ? '#8f2f27' : '#1f3a3f');
  },
  main_street_dawn(k, t) {
    k.fade(0, 0, W, 230, '#2f4a7a', '#e8795a', '#f2dfaa').oval(470, 196, 34, 34, '#fff4d6');
    k.trees(0, W, 226, 40, '#4a3020', 8);
    const p = t * 7;
    for (let i = 0; i < 7; i++) { const x = i * 118 - p; const h = 70 + (i * 37) % 46; k.box(x, 250 - h, 108, h, ['#5a1f1f', '#2b4a45', '#6b6a68', '#4a3020'][i % 4]).box(x, 246 - h, 108, 5, '#c9a24b').box(x + 12, 214, 84, 28, i % 3 ? '#1d2a4a' : '#f2dfaa'); }
    k.box(0, 250, W, 110, '#96693e').box(0, 250, W, 5, '#a39f96');
    for (let i = 0; i < 6; i++) k.box(i * 140 - ((p * 2) % 140), 304, 60, 5, '#f2dfaa');
  },
  montage_you(k, t) {
    k.fade(0, 0, W, H, '#4a3020', '#2a1c14');
    for (let i = 0; i < 12; i++) k.poly(i % 2 ? '#5c3a2c' : '#4a3020', [320, 180], [320 + 500 * Math.cos(i * 0.5236 + t * 0.05), 180 + 500 * Math.sin(i * 0.5236 + t * 0.05)], [320 + 500 * Math.cos((i + 1) * 0.5236 + t * 0.05), 180 + 500 * Math.sin((i + 1) * 0.5236 + t * 0.05)]);
  },
  drive_in_truck(k, t) {
    k.fade(0, 0, W, 240, '#1d2a4a', '#c4472e', '#f2dfaa').trees(0, W, 236, 54, '#14232a', 3).box(0, 232, W, 128, '#4a3020');
    k.box(60, 60, 220, 128, '#d8d2c4').poly('#8a4a5a', [130, 140], [136, 122], [160, 104], [184, 122], [210, 130], [204, 146]).box(90, 188, 6, 60, '#2a1c14').box(240, 188, 6, 60, '#2a1c14');
    const x = Math.max(360, 660 - t * 190);
    k.box(x, 150, 210, 100, '#c9a24b').box(x, 150, 210, 9, '#c4472e').poly('#8f2f27', [x, 250], [x, 190], [x - 36, 192], [x - 52, 222], [x - 52, 250]).poly('#93b5d1', [x - 6, 196], [x - 32, 197], [x - 44, 220], [x - 6, 220]);
    k.text("PIKE'S PAGEANT", x + 105, 200, 20, '#5a1f1f', 'center', 'Georgia, serif').text('OF WONDERS', x + 105, 222, 15, '#5a1f1f', 'center', 'Georgia, serif');
    for (const dx of [-26, 40, 170]) k.oval(x + dx, 254, 17, 17, '#0b1214').oval(x + dx, 254, 6, 6, '#6b6a68');
  },
  newspaper(k, t, text, day = 'WEDNESDAY, JULY 17') {
    k.box(0, 0, W, H, '#2a1c14');
    const s = Math.min(1, t * 2.4);
    k.ctx.save(); k.ctx.translate(W / 2, H / 2); k.ctx.rotate((1 - s) * 7 - 0.03); k.ctx.scale(0.2 + s * 0.8, 0.2 + s * 0.8);
    k.box(-215, -150, 430, 330, '#f2dfaa').text('THE ST. JUDE PICAYUNE', 0, -118, 26, '#14232a', 'center', 'Georgia, serif').box(-200, -108, 400, 2, '#14232a').text(`FOUNDERS' WEEK EXTRA   ${day}, 1991   FREE`, 0, -94, 10, '#3b3b3f', 'center').box(-200, -88, 400, 1, '#14232a');
    const words = (text ?? '').split(' '); const lines = ['']; for (const w of words) { if ((lines[lines.length - 1] + w).length > 21) lines.push(''); lines[lines.length - 1] += `${w} `; }
    lines.forEach((l, i) => k.text(l.trim(), 0, -52 + i * 31, 27, '#0b1214', 'center', 'Georgia, serif'));
    const y0 = -34 + lines.length * 31;
    for (let c = 0; c < 3; c++) for (let i = 0; i < 16; i++) k.box(-198 + c * 136, y0 + i * 8, i % 5 === 4 ? 70 : 122, 2, '#a39f96');
    k.ctx.restore();
  },
  newspaper_friday(k, t, text) { CARDS.newspaper(k, t, text, 'FRIDAY, JULY 19'); },
  low_ground(k, t) {
    k.fade(0, 0, W, 210, '#93b5d1', '#f2dfaa').trees(0, W, 206, 44, '#5f8f5a', 9).box(0, 204, W, 58, '#5f8f5a').box(0, 262, W, 98, '#96693e').box(0, 262, W, 4, '#6e4a2e');
    ['#c4d19a', '#d8d2c4', '#93b5d1'].forEach((c, i) => {
      const x = 34 + i * 204;
      k.box(x, 128, 164, 118, c).poly('#6b6a68', [x - 12, 130], [x + 20, 84], [x + 144, 84], [x + 176, 130]).box(x + 62, 160, 40, 86, '#6e4a2e').box(x + 94, 204, 4, 4, '#c9a24b');
      k.box(x + 14, 160, 32, 36, '#2f4a7a').box(x + 118, 160, 32, 36, '#2f4a7a').box(x + 46, 246, 72, 8, '#a39f96').box(x + 40, 254, 84, 8, '#a39f96');
    });
    const b = Math.sin(t * 3) * 9; // one lady, one broom
    k.oval(196, 190, 8, 9, '#8a5a3c').poly('#c4472e', [186, 200], [206, 200], [212, 246], [180, 246]).line(200, 208, 214 + b * 0.4, 222, '#8a5a3c', 4).line(212, 200, 218 + b, 258, '#c9a24b', 3).poly('#f2dfaa', [212 + b, 254], [224 + b, 254], [228 + b, 266], [208 + b, 266]);
  },
  jury_room(k, t) { hall(k); k.glow(318, 150, 60, '#fff4d6', 0.12 + Math.sin(t * 2) * 0.03); heads(k); },
  long_walk(k, t) {
    hall(k);
    // about ninety seconds from the back to the front, and he stops to rest on every step
    const step = t / 1.55;
    const x = 590 - (Math.floor(step) + Math.min(1, (step % 1) * 3)) * 5;
    const dip = Math.abs(Math.sin(step * Math.PI)) * 3;
    k.poly('#f2dfaa', [x - 9, 212], [x + 9, 212], [x + 7, 252], [x - 8, 252]).poly('#fff4d6', [x - 15, 164 + dip], [x + 12, 162 + dip], [x + 14, 214], [x - 13, 214]).oval(x - 4, 152 + dip, 9, 11, '#e8b088').box(x - 12, 140 + dip, 17, 7, '#d8d2c4');
    k.line(x - 12, 172 + dip, x - 25, 200, '#fff4d6', 6).line(x - 26, 198, x - 28, 252, '#2a1c14', 3).box(x - 32, 194, 10, 5, '#d8d2c4');
    heads(k);
  },
  night_porch(k, t) {
    k.fade(0, 0, W, H, '#0b1214', '#1d2a4a').box(0, 270, W, 90, '#2a1c14').box(230, 70, 180, 200, '#4a3020').box(242, 82, 156, 188, '#6e4a2e').box(256, 96, 56, 70, '#4a3020').box(328, 96, 56, 70, '#4a3020').box(380, 176, 7, 7, '#c9a24b');
    k.glow(440, 96, 170, '#f2dfaa', 0.55).box(434, 86, 12, 18, '#fff4d6');
    k.poly('#fff4d6', [282, 286], [366, 282], [370, 322], [286, 326]).line(284, 288, 328, 308, '#a39f96').line(366, 284, 328, 308, '#a39f96').oval(328, 307, 5, 5, '#8f2f27');
    for (let i = 0; i < 5; i++) k.box(440 + Math.sin(t * 3 + i * 2) * 28, 90 + Math.cos(t * 4 + i) * 22, 2, 2, '#f2dfaa');
  },
};
