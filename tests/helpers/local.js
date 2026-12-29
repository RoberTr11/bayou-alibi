// Runs the real engine with a fake clock and no sockets. Fast enough to play a whole act in a test.
import { createEngine } from '../../game/engine.js';
import { createParty, addPlayer } from '../../game/state.js';
import { loadContent } from '../../server/loader.js';
import { fileURLToPath } from 'node:url';
import { EV } from '../../shared/protocol.js';

export const content = loadContent(fileURLToPath(new URL('../../data', import.meta.url)));

export function localGame(townies = ['remy'], useContent = content) {
  let now = 1000;
  const timers = new Map();
  const inbox = {}; // token -> [{event, payload}]
  const io = {
    epoch: 1,
    now: () => now,
    schedule: (code, key, ms, fn) => timers.set(key, { at: now + ms, fn }),
    cancel: (code, key) => timers.delete(key),
    send: (token, event, payload) => (inbox[token] ??= []).push({ event, payload: structuredClone(payload) }),
  };
  const engine = createEngine(useContent, { ...io, debug: true });
  const party = createParty(useContent, { code: 'TEST', now });
  const tokens = {};
  for (const id of townies) {
    addPlayer(party, { token: `tok_${id}`, name: `P-${id}`, townieId: id, now });
    tokens[id] = `tok_${id}`;
  }
  const game = {
    engine, party, tokens, inbox,
    now: () => now,
    /** let time pass and fire whatever comes due, in order */
    advance(ms) {
      const until = now + ms;
      for (;;) {
        const due = [...timers].filter(([, t]) => t.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        now = Math.max(now, due[1].at);
        due[1].fn();
      }
      now = until;
    },
    send: (token, event, payload = {}) => engine.handle(party, token, event, payload),
    /** act as a townie: uses its own player, or swaps the only player over to it */
    as(townieId, event, payload = {}) {
      let token = Object.values(party.players).find((p) => p.townieId === townieId && p.connected)?.token;
      if (!token) {
        token = Object.values(party.players).find((p) => p.connected).token;
        const r = engine.handle(party, token, EV.TOWNIE_TAKE, { townieId });
        if (!r.ok) throw new Error(`cannot take ${townieId}: ${r.message}`);
      }
      return engine.handle(party, token, event, payload);
    },
    view: (townieId) => engine.view(party, Object.values(party.players).find((p) => p.townieId === townieId)?.token ?? Object.keys(party.players)[0]),
    skipFilms() {
      for (let i = 0; i < 40 && party.cutscene; i++) for (const p of Object.values(party.players)) if (p.connected) engine.handle(party, p.token, EV.SCRIPT_SKIP, {});
    },
    got: (token, event) => (inbox[token] ?? []).filter((m) => m.event === event).map((m) => m.payload),
  };
  return game;
}
