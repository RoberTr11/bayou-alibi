// Report on data/assets.json: what exists, what is still gray-box. `--strict` fails on lies.
// A status of "placeholder" or "final" requires the file to exist under public/assets/.
import fs from 'node:fs';
import path from 'node:path';

const STATUS = ['graybox', 'placeholder', 'final'];
const root = process.env.ASSET_ROOT ? path.resolve(process.env.ASSET_ROOT) : process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data', 'assets.json'), 'utf8'));
const strict = process.argv.includes('--strict');
const problems = [];
const seen = new Set();
const byEpisode = {};

for (const a of manifest.assets) {
  if (seen.has(a.id)) problems.push(`duplicate asset id ${a.id}`);
  seen.add(a.id);
  if (!STATUS.includes(a.status)) problems.push(`${a.id}: status "${a.status}" must be one of ${STATUS.join(', ')}`);
  const exists = fs.existsSync(path.join(root, 'public', 'assets', a.file));
  if (a.status !== 'graybox' && !exists) problems.push(`${a.id}: status ${a.status} but public/assets/${a.file} is missing`);
  if (a.status === 'graybox' && exists) problems.push(`${a.id}: file exists, set status to placeholder or final`);
  const m = (byEpisode[a.episode] ??= { graybox: 0, placeholder: 0, final: 0 });
  if (m[a.status] !== undefined) m[a.status] += 1;
}

console.log('episode    graybox  placeholder  final');
for (const [m, c] of Object.entries(byEpisode).sort()) {
  console.log(`${m.padEnd(10)} ${String(c.graybox).padEnd(8)} ${String(c.placeholder).padEnd(12)} ${c.final}`);
}
if (problems.length > 0) {
  for (const p of problems) console.log(`[ASSET-${strict ? 'FAIL' : 'WARN'}] ${p}`);
  if (strict) process.exit(1);
}
console.log(`[PASS] ${manifest.assets.length} assets listed${problems.length ? ` (${problems.length} warnings)` : ''}.`);
