// The data checker has to catch the mistakes people really make when writing content.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function check(file, edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bayou-'));
  fs.cpSync('data', dir, { recursive: true });
  if (file) {
    const f = path.join(dir, file);
    const before = fs.readFileSync(f, 'utf8');
    const after = edit(before);
    assert.notEqual(after, before, 'the sabotage must change something');
    fs.writeFileSync(f, after);
  }
  const r = spawnSync(process.execPath, ['scripts/validate-data.js'], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true });
  return { code: r.status, out: r.stdout + r.stderr };
}

const CASES = [
  ['an offer that holds back a note that does not exist', 'offers.json', (s) => s.replace('"winch_counter"', '"winch_cnter"'), /unknown clue "winch_cnter"/],
  ['a typo in a clue id', 'talks/zelda.json', (s) => s.replace('"open_wagon"', '"open_wagn"'), /unknown clue "open_wagn"/],
  ['a conversation that leads nowhere', 'talks/zelda.json', (s) => s.replace('"next": "deal"', '"next": "daal"'), /"daal" does not exist/],
  ['a flag nobody sets', 'locations/town_square.json', (s) => s.replaceAll('"gideon_met"', '"gideon_mt"'), /that nothing ever sets/],
  ['a hotspot nobody can reach', 'locations/parish_jail.json', (s) => s.replace('"approach": [ 82, 284 ]', '"approach": [ 82, 20 ]'), /approach point/],
  ['a clue nobody can learn', 'locations/old_landing.json', (s) => s.replace('{ "op": "clue", "clue": "planks" }', '{ "op": "cue", "key": "x" }'), /nobody can ever learn this/],
  ['a deduction that reuses a pair hidden in a linksAny', 'deductions.json', (s) => s.replace('"links": [ "josie_echo", "josie_flyer" ]', '"links": [ "heard_doc", "heard_ma" ]'), /already uses the pair heard_doc\+heard_ma/],
  ['a linksAny with only two notes', 'deductions.json', (s) => s.replace('"heard_tad", "heard_doc", "heard_wendell"', '"heard_tad"'), /needs three notes or more/],
  ['a note still marked "later" once somebody can learn it', 'clues.json', (s) => s.replace('"title": "Dents in the pier",', '"title": "Dents in the pier", "later": "E9.9",'), /take out "later"/],
  ['a stretch of river with no whole-number answer', 'river.json', (x) => x.replace('"answer": 14', '"answer": 14.5'), /whole number/],
  ['a stretch where nobody says how fast', 'river.json', (x) => x.replace(', "snag": true', ''), /exactly one side needs a "snag"/],
  ['a barge that sends the boat into a snag', 'river.json', (x) => x.replace('on the near side."', 'on the near side.", "snag": true'), /a snag on the clear side/],
  ['help that makes a mistake free', 'river.json', (x) => x.replace('"most": 1', '"most": 0'), /one station is enough/],
  ['help with nothing to earn it', 'river.json', (x) => x.replace('"if": { "flag": "cb_1033" },', ''), /needs an "if"/],
  ['help that asks about a flag nobody sets', 'river.json', (x) => x.replace('"cb_1033"', '"cb_1034"'), /that nothing ever sets/],
  ['a missing comma', 'clues.json', (s) => s.replace(',', ''), /clues\.json/],
];

test('the shipped data passes', () => assert.equal(check().code, 0));
for (const [name, file, edit, want] of CASES) {
  test(`catches ${name}`, () => {
    const r = check(file, edit);
    assert.equal(r.code, 1);
    assert.match(r.out, want);
  });
}
