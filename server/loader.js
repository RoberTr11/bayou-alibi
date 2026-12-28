// Reads data/ once at boot. Nothing else on the server touches the disk.
import fs from 'node:fs';
import path from 'node:path';
import { buildContent, PARTS, FOLDERS } from '../game/content.js';

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new Error(`${path.basename(path.dirname(file))}/${path.basename(file)}: ${e.message}`); }
}

export function loadRaw(dir) {
  const raw = {};
  for (const name of PARTS) raw[name] = readJson(path.join(dir, `${name}.json`));
  for (const folder of FOLDERS) {
    raw[folder] = {};
    for (const f of fs.readdirSync(path.join(dir, folder)).filter((n) => n.endsWith('.json'))) {
      raw[folder][path.basename(f, '.json')] = readJson(path.join(dir, folder, f));
    }
  }
  return raw;
}

export const loadContent = (dir) => buildContent(loadRaw(dir));
