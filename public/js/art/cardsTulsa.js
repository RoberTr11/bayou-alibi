// Film cards for the Route Book (E3.8). cards.js hands them on. Placeholder until real art exists.
const W = 640;
const H = 360;

export const TULSA_CARDS = {
  // Behind the tent: the sheriff with his hat off, and Zelda holding the receiver out to him.
  tulsa_dial(k, t) {
    k.fade(0, 0, W, 250, '#5a7fae', '#93b5d1', '#f2dfaa').trees(0, W, 246, 70, '#3f6b4f', 37).box(0, 240, W, 12, '#5f8f5e').ground(0, 250, W, 110, '#c08e56', '#96693e', '#e0b97e', 53);
    k.box(446, 128, 194, 120, '#d8d2c4').box(446, 128, 194, 6, '#a39f96').box(446, 196, 194, 4, '#5a7fae').box(480, 152, 56, 34, '#6b6a68').box(484, 156, 48, 26, '#f2dfaa');
    k.box(312, 0, 12, 318, '#6e4a2e').box(312, 0, 3, 318, '#96693e').oval(318, 319, 24, 4, '#6e4a2e');
    k.box(290, 108, 56, 82, '#2f4a7a').box(290, 108, 56, 6, '#5a7fae').box(297, 122, 42, 62, '#3b3b3f').box(302, 128, 10, 44, '#0b1214').box(318, 128, 17, 7, '#d8d2c4');
    for (let i = 0; i < 9; i++) k.box(318 + (i % 3) * 6, 142 + Math.floor(i / 3) * 7, 4, 5, '#d8d2c4');
    // Zelda, and the receiver on its cord
    const out = Math.min(1, t / 1.6);
    const hx = 344 - out * 104;
    const hy = 176 - out * 6;
    k.line(306, 176, 300, 222, '#a39f96', 3).line(300, 222, hx + 6, hy + 14, '#a39f96', 3);
    k.oval(392, 322, 34, 5, '#6e4a2e').poly('#1d2a4a', [370, 232], [412, 232], [424, 320], [360, 320]).poly('#8f2f27', [372, 166], [410, 166], [414, 238], [368, 238]).box(376, 214, 32, 54, '#fff4d6').oval(390, 146, 14, 17, '#e0b97e').poly('#c4472e', [374, 144], [378, 124], [402, 124], [408, 146], [406, 168], [400, 146], [380, 136]).box(380, 145, 3, 4, '#2a1c14').box(389, 145, 3, 4, '#2a1c14').box(382, 155, 8, 2, '#8f2f27');
    k.line(376, 178, hx + 8, hy + 6, '#8f2f27', 9).oval(hx + 6, hy + 5, 6, 6, '#e0b97e').line(hx - 6, hy - 10, hx + 2, hy + 16, '#0b1214', 8);
    // the sheriff, and his hat in both hands
    k.oval(168, 324, 40, 5, '#6e4a2e').box(146, 246, 20, 76, '#4a3020').box(172, 246, 20, 76, '#4a3020').poly('#96693e', [138, 168], [198, 168], [202, 250], [134, 250]).box(134, 244, 68, 7, '#2a1c14').oval(170, 144, 17, 20, '#e0b97e').box(154, 124, 32, 11, '#a39f96').box(152, 130, 6, 16, '#a39f96').box(188, 184, 7, 7, '#c9a24b').box(168, 146, 4, 2, '#2a1c14').box(178, 146, 4, 2, '#2a1c14').box(169, 154, 14, 3, '#a39f96');
    k.line(144, 178, 152, 220, '#96693e', 11).line(194, 178, 188, 220, '#96693e', 11).oval(170, 226, 29, 6, '#c08e56').box(156, 212, 28, 13, '#c08e56').box(156, 221, 28, 3, '#4a3020').oval(152, 224, 6, 6, '#e0b97e').oval(188, 224, 6, 6, '#e0b97e');
  },
  // One wire, a long way, and a lit window at the far end of it.
  tulsa_line(k, t) {
    k.fade(0, 0, W, 250, '#1d2a4a', '#5a7fae', '#e8795a', '#f2dfaa').box(0, 248, W, 112, '#4a3020').box(0, 248, W, 3, '#96693e');
    for (let i = 0; i < 40; i++) k.box((i * 97) % W, 262 + ((i * 41) % 92), 22 + (i % 4) * 9, 2, i % 2 ? '#6e4a2e' : '#2a1c14');
    const poles = [[30, 300, 250], [190, 278, 178], [310, 266, 128], [400, 259, 94], [468, 255, 70], [520, 252, 52]];
    poles.forEach(([x, y, h], i) => {
      const s = h / 250;
      k.box(x, y - h, Math.max(2, 9 * s), h, '#2a1c14').box(x - 30 * s, y - h + 12 * s, 68 * s, Math.max(2, 6 * s), '#2a1c14');
      const n = poles[i + 1] ?? [572, 250, 24];
      const [ax, ay, bx, by] = [x + 4 * s, y - h + 10 * s, n[0], n[1] - n[2] + 4];
      const mx = (ax + bx) / 2; const my = (ay + by) / 2 + 22 * s;
      k.line(ax, ay, mx, my, '#2a1c14', 2).line(mx, my, bx, by, '#2a1c14', 2);
    });
    k.box(562, 226, 48, 26, '#2a1c14').poly('#2a1c14', [556, 228], [586, 208], [616, 228]);
    if (t > 1) k.box(580, 232, 11, 11, '#f2dfaa').box(585, 232, 1, 11, '#6e4a2e').box(580, 237, 11, 1, '#6e4a2e');
  },
  // The blotter, a lamp, a hand, one key.
  tulsa_key(k, t) {
    k.planks(0, 0, W, H, '#6e4a2e', '#4a3020', 6).box(90, 40, 460, 290, '#2b4a45').box(90, 40, 22, 290, '#4a3020').box(528, 40, 22, 290, '#4a3020');
    k.box(128, 70, 128, 160, '#fff4d6').box(142, 86, 78, 4, '#6b6a68');
    for (let i = 0; i < 6; i++) k.box(142, 104 + i * 14, i % 3 === 2 ? 66 : 98, 2, '#a39f96');
    k.box(142, 208, 98, 1, '#2a1c14');
    k.box(452, 64, 54, 42, '#3b3b3f').oval(479, 84, 13, 13, '#6b6a68');
    // the sleeve and the back of his hand, under the key; the thumb goes over it
    k.poly('#96693e', [486, 360], [640, 250], [640, 360]).poly('#e0b97e', [372, 250], [396, 214], [452, 210], [540, 292], [504, 338], [420, 312]);
    for (let i = 0; i < 4; i++) k.line(404 + i * 15, 232 + i * 21, 356 + i * 15, 222 + i * 23, '#e0b97e', 17).oval(356 + i * 15, 222 + i * 23, 8, 8, '#e0b97e');
    for (let i = 0; i < 3; i++) k.line(362 + i * 15, 233 + i * 23, 414 + i * 15, 244 + i * 21, '#c08e56', 2);
    // it turns over, and over
    const w = Math.cos(t * 1.5);
    const y = 206;
    const tall = Math.abs(w);
    k.box(276, y - 4, 72, 8, '#c9a24b').box(276, y - 4, 72, 2, '#f2dfaa').box(282, w > 0 ? y : y - 20 * tall, 8, Math.max(4, tall * 20), '#c9a24b').box(298, w > 0 ? y : y - 14 * tall, 7, Math.max(4, tall * 14), '#c9a24b');
    k.oval(364, y, 22, Math.max(4, tall * 22), '#c9a24b').oval(364, y, 10, Math.max(2, tall * 10), '#2b4a45');
    k.line(424, 214, 384, 200, '#e0b97e', 18).oval(383, 200, 9, 9, '#e0b97e').line(424, 224, 388, 211, '#c08e56', 2).oval(379, 198, 4, 5, '#f2dfaa');
  },
};
