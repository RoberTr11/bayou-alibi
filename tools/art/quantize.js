// Downscale an image to the true pixel grid and snap every pixel to the shared palette.
// usage: node tools/art/quantize.js in.png out.png --size 64x64 [--fit contain|cover|stretch]
//        [--alpha 128] [--dither none|bayer] [--palette tools/art/palette.json]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, writePng, newPng, loadPalette, nearestIndex, distance } from './png.js';

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Area-average resize (alpha-weighted so transparent pixels do not darken edges). */
export function resizeBox(src, width, height, fit = 'stretch') {
  let dw = width;
  let dh = height;
  let ox = 0;
  let oy = 0;
  let sx0 = 0;
  let sy0 = 0;
  let sw = src.width;
  let sh = src.height;
  if (fit === 'contain') {
    const k = Math.min(width / src.width, height / src.height);
    dw = Math.max(1, Math.round(src.width * k));
    dh = Math.max(1, Math.round(src.height * k));
    ox = Math.floor((width - dw) / 2);
    oy = Math.floor((height - dh) / 2);
  } else if (fit === 'cover') {
    const k = Math.max(width / src.width, height / src.height);
    sw = Math.round(width / k);
    sh = Math.round(height / k);
    sx0 = Math.floor((src.width - sw) / 2);
    sy0 = Math.floor((src.height - sh) / 2);
  }
  const out = newPng(width, height);
  const stepX = sw / dw;
  const stepY = sh / dh;
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const x0 = sx0 + x * stepX;
      const y0 = sy0 + y * stepY;
      let r = 0; let g = 0; let b = 0; let a = 0; let wsum = 0;
      for (let yy = Math.floor(y0); yy < Math.min(src.height, Math.ceil(y0 + stepY)); yy++) {
        for (let xx = Math.floor(x0); xx < Math.min(src.width, Math.ceil(x0 + stepX)); xx++) {
          const w = Math.min(xx + 1, x0 + stepX) - Math.max(xx, x0);
          const h = Math.min(yy + 1, y0 + stepY) - Math.max(yy, y0);
          const area = Math.max(0, w) * Math.max(0, h);
          const i = (yy * src.width + xx) * 4;
          const al = src.data[i + 3] / 255;
          r += src.data[i] * al * area; g += src.data[i + 1] * al * area; b += src.data[i + 2] * al * area;
          a += al * area; wsum += area;
        }
      }
      const o = ((y + oy) * width + (x + ox)) * 4;
      if (a > 0) { out.data[o] = r / a; out.data[o + 1] = g / a; out.data[o + 2] = b / a; }
      out.data[o + 3] = wsum > 0 ? Math.round((a / wsum) * 255) : 0;
    }
  }
  return out;
}

/** Snap every opaque pixel to the palette; pixels under the alpha threshold become fully transparent. colours: see loadColours. */
export function snapToPalette(img, palette, { alpha = 128, dither = 'none', colours = [] } = {}) {
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (img.data[i + 3] < alpha) { img.data[i + 3] = 0; continue; }
      let rgb = [img.data[i], img.data[i + 1], img.data[i + 2]];
      if (dither === 'bayer') {
        const t = (BAYER4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 24;
        rgb = rgb.map((c) => Math.max(0, Math.min(255, c + t)));
      }
      let p = palette[nearestIndex(rgb, palette)];
      let d = distance(rgb, p);
      for (const c of colours) {
        const near = distance(rgb, c.from);
        if (near < d) { d = near; p = c.use[(x + y) % c.use.length]; }
      }
      img.data[i] = p[0]; img.data[i + 1] = p[1]; img.data[i + 2] = p[2]; img.data[i + 3] = 255;
    }
  }
  return img;
}

function parseArgs(argv) {
  const opts = { size: null, fit: 'contain', alpha: 128, dither: 'none', palette: 'tools/art/palette.json' };
  const files = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) opts[argv[i].slice(2)] = argv[++i];
    else files.push(argv[i]);
  }
  return { opts, files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { opts, files } = parseArgs(process.argv.slice(2));
  if (files.length !== 2 || !opts.size || !/^\d+x\d+$/.test(opts.size)) {
    console.error('usage: node tools/art/quantize.js in.png out.png --size 64x64 [--fit contain|cover|stretch] [--alpha 128] [--dither none|bayer]');
    process.exit(2);
  }
  const [w, h] = opts.size.split('x').map(Number);
  const palette = loadPalette(path.resolve(opts.palette));
  const small = resizeBox(readPng(files[0]), w, h, opts.fit);
  writePng(files[1], snapToPalette(small, palette, { alpha: Number(opts.alpha), dither: opts.dither }));
  console.log(`wrote ${files[1]} (${w}x${h}, ${palette.length} colours)`);
}
