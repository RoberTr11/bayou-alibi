// All sound is generated: no files to license. Starts on the first tap, as browsers require.
let ctx = null;
let master = null;
let muted = false;
let rainNode = null;

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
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
