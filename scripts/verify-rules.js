// scripts/verify-rules.js: enforces project invariants. Run with `npm run check`.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const MAX_LINES = 250;
const WARN_LINES = 220;
const root = process.cwd();
const JS_DIRS = ['game', 'server', 'shared', 'demo', 'manual', 'public/js', 'scripts', 'tests', 'tools'];
const ROOT_JS = ['server.js'];
const SKIP = new Set(['node_modules', '.git', 'vendor', 'dist', 'coverage']);
const BUILTIN_EVENTS = new Set([
  'connection', 'connect', 'disconnect', 'disconnecting', 'connect_error', 'reconnect', 'reconnect_attempt', 'error',
]);
const isJs = (name) => /\.m?js$/.test(name);
const errors = [];
const warnings = [];
const fail = (msg) => errors.push(`[FAIL] ${msg}`);
const warn = (msg) => warnings.push(`[WARN] ${msg}`);
const exists = (p) => fs.existsSync(path.join(root, p));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function walk(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  const out = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...walk(rel));
    else if (isJs(entry.name)) out.push(rel);
  }
  return out;
}

function countLines(text) {
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  return lines.length;
}

function checkSource(file, src, allEvents) {
  const code = src.replace(/\/\/.*$/gm, '');
  if (file.startsWith('game/')) {
    // The rules run on the server and in a browser page, and tests give them a fake clock. Keep them pure.
    const impure = code.match(/\b(Date\.now|setTimeout|setInterval|Math\.random|document\.|window\.|localStorage|process\.|console\.)/);
    if (impure) fail(`${file}: uses ${impure[1]}. Rules in game/ get time, timers and sending from the engine's io object.`);
    if (/from\s+['"](node:|\.\.\/server|\.\.\/public)/.test(code)) fail(`${file}: game/ may import only game/ and shared/.`);
  }
  if (file.startsWith('public/') && /from\s+['"][^'"]*\/(server|game)\//.test(code)) fail(`${file}: browsers must not import server/ or game/. The view is all they get.`);
  if (file.startsWith('server/') || file.startsWith('game/')) {
    if (/delete\s+[\w$.]*players\b|players\.(delete|splice|clear)\(/.test(code)) {
      fail(`${file}: deletes players. Players are NEVER deleted; set connected=false instead.`);
    }
    for (const m of code.matchAll(/\.(?:on|once|emit|off)\(\s*['"`]([^'"`]+)['"`]/g)) {
      if (!allEvents.has(m[1]) && !BUILTIN_EVENTS.has(m[1])) fail(`${file}: event literal "${m[1]}". Use EV.* from shared/protocol.js.`);
    }
  }
  if (file.startsWith('public/js/net/')) {
    for (const m of code.matchAll(/\.(?:on|once|emit|off)\(\s*['"`]([^'"`]+)['"`]/g)) {
      if (!allEvents.has(m[1]) && !BUILTIN_EVENTS.has(m[1])) fail(`${file}: event literal "${m[1]}". Use EV.* from shared/protocol.js.`);
    }
  }
  if ((file === 'server/net.js' || file === 'server/registry.js' || file.startsWith('game/'))
    && /\b(readFileSync|writeFileSync|readdirSync|existsSync|execSync)\b/.test(code)) {
    fail(`${file}: blocking *Sync call in a hot path. Load content once at boot in server/loader.js.`);
  }
}

function checkPackageJson() {
  if (!exists('package.json')) return fail('package.json missing');
  const pkg = JSON.parse(read('package.json'));
  if (pkg.type !== 'module') fail('package.json must set "type": "module"');
  const phaser = pkg.dependencies?.phaser ?? '';
  if (!/^3\.\d+\.\d+$/.test(phaser)) {
    fail(`phaser must be pinned to an exact 3.x version (found "${phaser}"). Phaser 4 is NOT supported here.`);
  }
  return undefined;
}

function checkServer() {
  if (!exists('server.js')) return fail('server.js missing');
  const src = read('server.js');
  if (!/pingTimeout:\s*60000/.test(src)) fail('server.js: missing pingTimeout: 60000');
  if (!/pingInterval:\s*25000/.test(src)) fail('server.js: missing pingInterval: 25000');
  if (!src.includes('0.0.0.0')) fail("server.js: must listen on host '0.0.0.0'");
  if (!src.includes('process.env.PORT')) fail('server.js: must use process.env.PORT');
  if (!src.includes('/healthz')) fail('server.js: missing /healthz route');
  return undefined;
}

function checkClientResilience(clientFiles) {
  if (clientFiles.length === 0) return;
  const all = clientFiles.map((f) => read(f)).join('\n');
  if (!all.includes('sessionStorage')) fail('public/js: playerToken must be kept in sessionStorage');
  if (!all.includes('visibilitychange')) fail('public/js: missing document visibilitychange rejoin handler');
}

function checkGitignore() {
  if (!exists('.gitignore')) return fail('.gitignore missing');
  const buf = fs.readFileSync(path.join(root, '.gitignore'));
  if ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff) || buf.includes(0)) {
    return fail('.gitignore is UTF-16 (PowerShell ">" does this). Re-save it as UTF-8.');
  }
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) warn('.gitignore has a UTF-8 BOM; remove it.');
  if (!/^node_modules\/?\s*$/m.test(buf.toString('utf8'))) fail('.gitignore must list node_modules/');
  return undefined;
}

async function loadEvents() {
  if (!exists('shared/protocol.js')) { fail('shared/protocol.js missing'); return new Set(); }
  const mod = await import(pathToFileURL(path.join(root, 'shared/protocol.js')).href);
  const values = Object.values(mod.EV);
  if (new Set(values).size !== values.length) fail('shared/protocol.js: duplicate event names in EV');
  return mod.ALL_EVENTS;
}

const allEvents = await loadEvents();
const files = [...ROOT_JS.filter(exists), ...JS_DIRS.flatMap(walk)];
for (const file of files) {
  const src = read(file);
  const n = countLines(src);
  if (n >= MAX_LINES) fail(`${file}: ${n} lines (must be under ${MAX_LINES}). Split by domain.`);
  else if (n >= WARN_LINES) warn(`${file}: ${n} lines. Split soon.`);
  try {
    execFileSync(process.execPath, ['--check', file], { cwd: root, stdio: 'pipe' });
  } catch (e) {
    fail(`${file}: syntax error\n${String(e.stderr || e.message).trim()}`);
  }
  checkSource(file, src, allEvents);
}
checkPackageJson();
checkServer();
checkGitignore();
checkClientResilience(walk('public/js'));

for (const w of warnings) console.warn(w);
if (errors.length > 0) {
  for (const e of errors) console.error(e);
  console.error(`\n${errors.length} problem(s). Fix them before continuing.`);
  process.exit(1);
}
console.log(`[PASS] Verified ${files.length} JS files (<${MAX_LINES} lines, valid syntax, invariants ok).`);
