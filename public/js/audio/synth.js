// All sound is generated: no files to license. Starts on the first tap, as browsers require.
let ctx = null;
let master = null;
let muted = false;
let rainNode = null;
let pendingMood = null;
let ambienceNodes = [];

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  if (pendingMood) ambience(pendingMood);
}

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export const isMuted = () => muted;

function tone(freq, at, len, { type = 'square', gain = 0.12, to = freq } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
}

function noise(at, len, freq, gain, q = 1) {
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * len);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = buf;
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.value = gain;
  s.connect(f).connect(g).connect(master);
  s.start(ctx.currentTime + at);
}

const caneTap = (at) => { noise(at, 0.06, 950, 1.6, 4); tone(170, at, 0.09, { type: 'triangle', gain: 0.5, to: 90 }); };
// offsets in ms, as sent by the server
export const playTaps = (at) => { unlock(); at.forEach((ms) => caneTap(ms / 1000)); };

export const sfx = {
  step: () => noise(0, 0.05, 420, 0.25, 2),
  tap: () => tone(520, 0, 0.05, { gain: 0.05 }),
  talk: (pitch) => tone(pitch, 0, 0.035, { gain: 0.035 }),
  clue: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.18, { type: 'triangle', gain: 0.16 })),
  deduce: () => [392, 523, 659, 988].forEach((f, i) => tone(f, i * 0.12, 0.34, { type: 'triangle', gain: 0.2 })),
  wrong: () => tone(210, 0, 0.35, { type: 'sawtooth', gain: 0.1, to: 80 }),
  item: () => [660, 990].forEach((f, i) => tone(f, i * 0.07, 0.1, { gain: 0.08 })),
  gate: () => { for (let i = 0; i < 9; i++) tone(300 + i * 34 + Math.random() * 50, i * 0.09, 0.16, { type: 'sawtooth', gain: 0.05 }); },
  ping: () => tone(880, 0, 0.2, { type: 'sine', gain: 0.15, to: 1320 }),
  buzzer: () => { tone(118, 0, 0.9, { type: 'sawtooth', gain: 0.2 }); tone(125, 0, 0.9, { type: 'square', gain: 0.1 }); },
  laugh: () => { for (let i = 0; i < 46; i++) { const at = i * 0.075 + Math.random() * 0.05; noise(at, 0.11, 500 + Math.random() * 900, 0.5 * Math.min(1, i / 6, (46 - i) / 16), 3); } },
  bees: () => { for (let i = 0; i < 5; i++) tone(172 + i * 13, i * 0.12, 3.2, { type: 'sawtooth', gain: 0.03, to: 200 + i * 17 }); },
  shutter: () => { noise(0, 0.03, 3200, 1.2, 2); noise(0.09, 0.05, 1900, 1, 2); tone(240, 0.2, 0.7, { type: 'sawtooth', gain: 0.05, to: 310 }); },
  radio: () => noise(0, 0.35, 2300, 0.5, 0.6),
};

export function rain(on) {
  if (!ctx) return;
  if (!on) { rainNode?.stop(); rainNode = null; return; }
  if (rainNode) return;
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  rainNode = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  rainNode.buffer = buf;
  rainNode.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 1300;
  g.gain.value = 0.11;
  rainNode.connect(f).connect(g).connect(master);
  rainNode.start();
}

export function ambience(mood) {
  if (!ctx) { pendingMood = mood; return; }
  const now = ctx.currentTime;
  for (const n of ambienceNodes) {
    try { n.gain.gain.cancelScheduledValues(now); n.gain.gain.setValueAtTime(n.gain.gain.value, now); n.gain.gain.linearRampToValueAtTime(0, now + 1); } catch (e) {}
    setTimeout(() => { try { n.stop(); } catch (e) {} }, 1100);
  }
  ambienceNodes = [];
  const make = (nodes) => { ambienceNodes.push(...nodes); };
  const target = muted ? 0 : 0.18;
  if (mood === 'inside') {
    const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 60;
    const g1 = ctx.createGain(); g1.gain.setValueAtTime(0, now); g1.gain.linearRampToValueAtTime(target * 0.6, now + 1);
    o1.connect(g1).connect(master); o1.start(now);
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 120;
    const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 240;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0, now); g2.gain.linearRampToValueAtTime(target * 0.15, now + 1);
    o2.connect(f2).connect(g2).connect(master); o2.start(now);
    make([{ gain: g1, stop: () => o1.stop() }, { gain: g2, stop: () => o2.stop() }]);
  } else {
    const isNight = mood === 'night' || mood === 'dusk';
    const center = isNight ? 4600 : 2600;
    const n = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = center; f.Q.value = 6;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(target * (isNight ? 0.22 : 0.12), now + 1);
    const lfo = ctx.createOscillator(); lfo.frequency.value = isNight ? 4.7 : 0.6;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = g.gain.value * 0.6;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(f).connect(g).connect(master);
    src.start(now); lfo.start(now);
    make([{ gain: g, stop: () => { src.stop(); lfo.stop(); } }]);
  }
  pendingMood = null;
}
