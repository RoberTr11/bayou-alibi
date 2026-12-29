import test from 'node:test';
import assert from 'node:assert/strict';
import { settings, loadSettings, saveSettings, applySettings, DEFAULTS, SIZE_PX } from '../public/js/settings.js';
import { setMuted, isMuted } from '../public/js/audio/synth.js';

reset();
function reset() { Object.assign(settings, { ...DEFAULTS }); }

test('text size steps are S 14px, M 16px, L 20px', () => {
  assert.equal(SIZE_PX.S, '14px');
  assert.equal(SIZE_PX.M, '16px');
  assert.equal(SIZE_PX.L, '20px');
});

test('defaults apply when nothing is stored', () => {
  assert.deepEqual(settings, { ...DEFAULTS });
});

test('choices survive a reload via localStorage', () => {
  const stored = {};
  const ls = {
    getItem: (k) => (k === 'bayou-settings' ? stored.bayou ?? null : null),
    setItem: (k, v) => { stored.bayou = String(v); },
  };
  const old = globalThis.localStorage;
  globalThis.localStorage = ls;
  try {
    settings.size = 'L'; settings.instant = true; settings.sound = false;
    saveSettings();
    assert.equal(stored.bayou, '{"size":"L","instant":true,"sound":false}');

    Object.assign(settings, { ...DEFAULTS }); // fresh tab, then load
    loadSettings();
    assert.deepEqual(settings, { size: 'L', instant: true, sound: false });
  } finally {
    globalThis.localStorage = old;
    reset();
  }
});

test('corrupt storage falls back to defaults instead of crashing', () => {
  let raw = null;
  const ls = {
    getItem: () => raw,
    setItem: (k, v) => { raw = String(v); },
  };
  const old = globalThis.localStorage;
  globalThis.localStorage = ls;
  try {
    raw = '{broken';
    loadSettings();
    assert.deepEqual(settings, { ...DEFAULTS });

    raw = '{"size":"L","instant":true}';
    loadSettings();
    assert.deepEqual(settings, { size: 'L', instant: true, sound: true });
  } finally {
    globalThis.localStorage = old;
    reset();
  }
});

test('applySettings sets html font size and mutes sound', () => {
  const style = {};
  const oldDoc = globalThis.document;
  globalThis.document = { documentElement: { style } };
  try {
    settings.size = 'S'; settings.sound = true;
    applySettings();
    assert.equal(style.fontSize, '14px');
    assert.equal(isMuted(), false);

    settings.size = 'L'; settings.sound = false;
    applySettings();
    assert.equal(style.fontSize, '20px');
    assert.equal(isMuted(), true);
  } finally {
    globalThis.document = oldDoc;
    setMuted(false);
    reset();
  }
});
