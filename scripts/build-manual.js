// Builds docs/MANUAL.html from manual/ and the game's own data, art and sound.
import fs from 'node:fs';
import { build } from 'esbuild';
import { loadRaw } from '../server/loader.js';

const out = await build({ entryPoints: ['manual/main.js'], bundle: true, format: 'iife', write: false, minify: true, target: 'es2022' });
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync('manual/page.html', 'utf8').replace('<!--SCRIPT-->', () => `<script>window.MANUAL_DATA=${safe(JSON.stringify(loadRaw('data')))}</script>\n<script>${safe(out.outputFiles[0].text)}</script>`);
fs.writeFileSync('docs/MANUAL.html', html);
console.log(`[PASS] docs/MANUAL.html (${Math.round(html.length / 1024)} KB)`);
