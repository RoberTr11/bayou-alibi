// The shared 32-colour palette (same as tools/art/palette.json) and a fast snap-to-palette pass.
export const HEX = ['#0b1214', '#14232a', '#1f3a3f', '#2b4a45', '#3f6b4f', '#5f8f5e', '#8fb27a', '#c3d19a',
  '#2a1c14', '#4a3020', '#6e4a2e', '#96693e', '#c08e56', '#e0b97e', '#f2dfaa', '#fff4d6',
  '#5a1f1f', '#8f2f27', '#c4472e', '#e8795a', '#1d2a4a', '#2f4a7a', '#5a7fae', '#93b5d1',
  '#3b3b3f', '#6b6a68', '#a39f96', '#d8d2c4', '#c9a24b', '#e0527a', '#5c3a2c', '#c28a68'];
const RGB = HEX.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const cache = new Int16Array(32768).fill(-1);

function nearest(r, g, b) {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  if (cache[key] >= 0) return cache[key];
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < RGB.length; i++) {
    const [pr, pg, pb] = RGB[i];
    const m = (r + pr) / 2;
    const d = (2 + m / 256) * (r - pr) ** 2 + 4 * (g - pg) ** 2 + (2 + (255 - m) / 256) * (b - pb) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  cache[key] = best;
  return best;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function snap(ctx, w, h, dither = 10) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
      const t = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * dither;
      const c = RGB[nearest(...[d[i], d[i + 1], d[i + 2]].map((v) => Math.max(0, Math.min(255, v + t))))];
      [d[i], d[i + 1], d[i + 2]] = c;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}
