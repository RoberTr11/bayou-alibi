// Small brushes shared by every painted scene. All of it is placeholder art drawn in code:
// a PNG listed in data/assets.json replaces a scene without touching this file.
export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export function rng(seed) {
  let s = seed || 7;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

export function brush(ctx) {
  const k = {
    ctx,
    box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return k; },
    poly(c, ...pts) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); return k; },
    oval(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); return k; },
    line(x1, y1, x2, y2, c, w = 1) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return k; },
    fade(x, y, w, h, ...stops) {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      return k;
    },
    glow(x, y, r, c, a = 0.6) {
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      const hex = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
      g.addColorStop(0, c + hex(a));
      g.addColorStop(1, `${c}00`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      return k;
    },
    text(str, x, y, size, c, align = 'left', font = 'monospace') {
      ctx.fillStyle = c;
      ctx.font = `bold ${size}px ${font}`;
      ctx.textAlign = align;
      ctx.fillText(str, x, y);
      return k;
    },
    trees(x, w, y, h, c, seed = 3) {
      const r = rng(seed);
      for (let i = x - 20; i < x + w + 20; i += 14 + r() * 18) {
        const t = h * (0.55 + r() * 0.45);
        k.oval(i, y - t * 0.55, 13 + r() * 12, t * 0.5, c).box(i - 2, y - t * 0.4, 4, t * 0.45, c);
      }
      return k.box(x, y - 5, w, 6, c);
    },
    moss(x, y, w, len, c, seed = 5) {
      const r = rng(seed);
      for (let i = 0; i < w; i += 3) k.box(x + i, y, 1 + (r() > 0.6), len * (0.3 + r() * 0.7), c);
      return k;
    },
    oak(x, y, s, bark, leaf, moss) {
      k.poly(bark, [x - 13 * s, y], [x - 6 * s, y - 50 * s], [x - 34 * s, y - 86 * s], [x - 28 * s, y - 90 * s], [x - 2 * s, y - 64 * s], [x + 5 * s, y - 100 * s], [x + 11 * s, y - 98 * s], [x + 8 * s, y - 62 * s], [x + 38 * s, y - 84 * s], [x + 42 * s, y - 78 * s], [x + 12 * s, y - 46 * s], [x + 16 * s, y]);
      for (const [dx, dy, rx, ry] of [[-36, -96, 32, 18], [0, -112, 40, 22], [38, -96, 34, 19], [-14, -88, 28, 14], [22, -84, 28, 13]]) k.oval(x + dx * s, y + dy * s, rx * s, ry * s, leaf);
      for (const [dx, l] of [[-52, 34], [-30, 26], [4, 22], [28, 30], [50, 38]]) k.moss(x + dx * s, y - 84 * s, 16 * s, l * s, moss, dx + 60);
      return k;
    },
    planks(x, y, w, h, base, seam, seed = 9) {
      const r = rng(seed);
      k.box(x, y, w, h, base);
      let py = y;
      let step = 5;
      while (py < y + h) {
        k.box(x, py, w, 1, seam);
        for (let i = 0; i < w / 70; i++) k.box(x + r() * w, py, 1, step, seam);
        py += step;
        step += 2.2;
      }
      return k;
    },
    ground(x, y, w, h, top, bottom, speck, seed = 11) {
      const r = rng(seed);
      k.fade(x, y, w, h, top, bottom);
      for (let i = 0; i < w * 0.35; i++) k.box(x + r() * w, y + r() * h, 1 + r() * 3, 1, speck);
      return k;
    },
    windowLit(x, y, w, h, lit, frame) {
      return k.box(x, y, w, h, frame).box(x + 1, y + 1, w - 2, h - 2, lit).box(x + w / 2 - 0.5, y, 1, h, frame).box(x, y + h / 2, w, 1, frame);
    },
  };
  return k;
}
