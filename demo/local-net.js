// Solo transport: the same engine the server runs, inside the page. Same interface as public/js/net/socket.js.
import { EV } from '/shared/protocol.js';
import { createEngine } from '../game/engine.js';
import { buildContent } from '../game/content.js';
import { createParty, addPlayer, hydrate, serialize } from '../game/state.js';

const KEY = 'bayou.solo';
const TOKEN = 'solo';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: play on, unsaved */ } };

export function localNet(raw) {
  const content = buildContent(raw);
  const handlers = {};
  const timers = new Map();
  let party = null;
  let saving = null;
  const io = {
    epoch: 1,
    now: () => Date.now(),
    schedule(code, key, ms, fn) { clearTimeout(timers.get(key)); timers.set(key, setTimeout(fn, ms)); },
    cancel(code, key) { clearTimeout(timers.get(key)); timers.delete(key); },
    send: (token, event, payload) => (handlers[event] ?? []).forEach((fn) => fn(structuredClone(payload))),
    changed(p) { clearTimeout(saving); saving = setTimeout(() => write(serialize(p)), 400); },
  };
  const engine = createEngine(content, { ...io, debug: true });
  return {
    solo: true,
    content,
    on: (event, fn) => (handlers[event] ??= []).push(fn),
    emit: async (event, payload) => engine.handle(party, TOKEN, event, payload),
    hasSave: () => read()?.status === 'PLAYING',
    begin() {
      party = createParty(content, { code: 'SOLO', now: Date.now() });
      addPlayer(party, { token: TOKEN, name: 'You', townieId: 'remy', now: Date.now() });
      engine.handle(party, TOKEN, EV.PARTY_START, {});
    },
    resume() {
      try { party = hydrate(content, read()); engine.connect(party, TOKEN); } catch { this.begin(); }
    },
  };
}
