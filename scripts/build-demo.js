// Builds dist/solo-demo.html: Act 1 for one player in one file, no server. Good for quick play-tests and sharing.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { loadRaw } from '../server/loader.js';

const root = process.cwd();
const out = await build({
  entryPoints: ['demo/main.js'], bundle: true, format: 'iife', write: false, minify: true, target: 'es2022',
  plugins: [{ name: 'shared', setup(b) { b.onResolve({ filter: /^\/shared\// }, (a) => ({ path: path.join(root, a.path) })); } }],
});
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Bayou Alibi: Act 1</title>
<style>${read('public/css/game.css')}</style>
</head>
<body>
<div id="app"></div>
<script>${safe(read('node_modules/phaser/dist/phaser.min.js'))}</script>
<script>window.BAYOU_DATA=${safe(JSON.stringify(loadRaw(path.join(root, 'data'))))}</script>
<script>${safe(out.outputFiles[0].text)}</script>
</body>
</html>
`;
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/solo-demo.html', html);
console.log(`[PASS] dist/solo-demo.html (${Math.round(html.length / 1024)} KB)`);
