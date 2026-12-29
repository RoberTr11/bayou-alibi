// Comfort settings: text size, instant text, sound. Remembered in localStorage.
import { setMuted } from './audio/synth.js';

const STORAGE = 'bayou-settings';
export const DEFAULTS = { size: 'M', instant: false, sound: true };
export const SIZE_PX = { S: '14px', M: '16px', L: '20px' };

// Shared, mutable state: app.js, hud.js and talk.js all read the same object.
export const settings = { ...DEFAULTS };

export function loadSettings() {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        Object.assign(settings, { ...DEFAULTS, ...parsed });
        if (!SIZE_PX[settings.size]) settings.size = DEFAULTS.size;
        settings.instant = Boolean(settings.instant);
        settings.sound = Boolean(settings.sound);
      } else Object.assign(settings, { ...DEFAULTS });
    }
  } catch (e) { Object.assign(settings, { ...DEFAULTS }); }
  return settings;
}

export function saveSettings() {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE, JSON.stringify(settings)); } catch (e) {}
}

export function applySettings() {
  document.documentElement.style.fontSize = SIZE_PX[settings.size] ?? SIZE_PX.M;
  setMuted(!settings.sound);
}
