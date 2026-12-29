// Sockets in, engine calls, sockets out. No game rules in this file.
import { EV, ERR, LIMITS } from '../shared/protocol.js';
import { validatePayload } from '../shared/validate.js';
import { createEngine } from '../game/engine.js';
import { createParty, addPlayer, hydrate, serialize, fail, ok, playerList } from '../game/state.js';
import { createRegistry } from './registry.js';
import { log } from './log.js';

const RATE_CLASS = { [EV.MOVE_TO]: 'move', [EV.CHAT_SAY]: 'chat', [EV.EMOTE_PLAY]: 'chat', [EV.PING_PLACE]: 'chat' };
const SEATLESS = new Set([EV.PARTY_CREATE, EV.PARTY_JOIN, EV.PARTY_REJOIN, EV.PARTY_RESTORE]);
const FROM_CLIENT = Object.values(EV).slice(Object.values(EV).indexOf(EV.PARTY_CREATE));

export function createNet(io, content, epoch) {
  const registry = createRegistry();
  const timers = new Map(); // "CODE:key" -> timeout
  const lastSave = new Map(); // code -> { at, pending }

  const send = (token, event, payload) => {
    const id = registry.socketOf(token);
    if (id) io.to(id).emit(event, payload);
  };
  const cancel = (code, key) => { clearTimeout(timers.get(`${code}:${key}`)); timers.delete(`${code}:${key}`); };
  const schedule = (code, key, ms, fn) => {
    cancel(code, key);
    timers.set(`${code}:${key}`, setTimeout(() => {
      timers.delete(`${code}:${key}`);
      try { fn(); } catch (e) { log.error('timer', key, e); }
    }, ms));
  };

  // The host's browser keeps the save file, because Render's free disk and memory are wiped on sleep.
  function pushSnapshot(party) {
    const s = lastSave.get(party.code) ?? { at: 0, pending: false };
    lastSave.set(party.code, s);
    if (s.pending) return;
    s.pending = true;
    schedule(party.code, 'save', Math.max(0, s.at + LIMITS.SNAPSHOT_EVERY_MS - Date.now()), () => {
      Object.assign(s, { at: Date.now(), pending: false });
      const host = playerList(party).find((p) => p.pid === party.hostPid);
      if (host) send(host.token, EV.SNAPSHOT, { snapshot: serialize(party) });
    });
  }

   const engine = createEngine(content, { now: () => Date.now(), epoch, schedule, cancel, send, changed: pushSnapshot, debug: process.env.DEBUG_MODE === '1' || process.env.NODE_ENV !== 'production' });

  function seat(socket, party, token) {
    const old = registry.bind(socket.id, party.code, token);
    if (old) io.sockets.sockets.get(old)?.disconnect(true);
    engine.connect(party, token);
    const { pid } = party.players[token];
    return ok({ partyCode: party.code, playerToken: token, pid });
  }

  const entry = {
    [EV.PARTY_CREATE](socket, { name, townieId }) {
      const party = createParty(content, { code: registry.newCode(), now: Date.now() });
      const token = registry.newToken();
      const res = addPlayer(party, { token, name, townieId, now: Date.now() });
      if (!res.ok) return res;
      registry.add(party);
      log.info('party', 'created', { code: party.code });
      return seat(socket, party, token);
    },
    [EV.PARTY_JOIN](socket, { partyCode, name, townieId }) {
      const party = registry.get(partyCode);
      if (!party) return fail(ERR.PARTY_NOT_FOUND, 'No party with that code. Check the letters, or ask the host to restore the save.');
      const token = registry.newToken();
      const res = addPlayer(party, { token, name, townieId, now: Date.now() });
      return res.ok ? seat(socket, party, token) : res;
    },
    [EV.PARTY_REJOIN](socket, { partyCode, playerToken }) {
      const party = registry.get(partyCode);
      if (!party || !party.players[playerToken]) return fail(ERR.PARTY_NOT_FOUND, 'That party is not running right now.');
      return seat(socket, party, playerToken);
    },
    [EV.PARTY_RESTORE](socket, { snapshot, playerToken }) {
      if (registry.get(snapshot.code)) return entry[EV.PARTY_REJOIN](socket, { partyCode: snapshot.code, playerToken });
      let party;
      try { party = hydrate(content, snapshot); } catch (e) { return fail(ERR.BAD_PAYLOAD, `That save could not be read: ${e.message}`); }
      if (!party.players[playerToken]) return fail(ERR.NOT_HOST, 'That save belongs to a different party.');
      registry.add(party);
      log.info('party', 'restored', { code: party.code });
      return seat(socket, party, playerToken);
    },
  };

  function limiter() {
    const buckets = {};
    return (event) => {
      const cls = RATE_CLASS[event] ?? 'default';
      const rate = LIMITS.RATE_PER_SEC[cls];
      const now = Date.now();
      const b = (buckets[cls] ??= { n: rate, at: now });
      b.n = Math.min(rate, b.n + ((now - b.at) / 1000) * rate);
      b.at = now;
      if (b.n < 1) return false;
      b.n -= 1;
      return true;
    };
  }

  const sweeper = setInterval(() => registry.sweep(Date.now(), (code) => {
    lastSave.delete(code);
    for (const key of [...timers.keys()]) if (key.startsWith(`${code}:`)) { clearTimeout(timers.get(key)); timers.delete(key); }
  }), 600000);
  sweeper.unref();

  return function attach(socket) {
    const allow = limiter();
    for (const event of FROM_CLIENT) {
      socket.on(event, (payload, ack) => {
        const reply = typeof ack === 'function' ? ack : () => {};
        try {
          if (!allow(event)) { reply(fail(ERR.RATE_LIMITED)); return; }
          if (SEATLESS.has(event)) {
            const checked = validatePayload(event, payload);
            reply(checked.ok ? entry[event](socket, checked.value) : checked);
            return;
          }
          const s = registry.seatOf(socket.id);
          const party = s && registry.get(s.code);
          reply(party ? engine.handle(party, s.token, event, payload) : fail(ERR.NOT_IN_PARTY));
        } catch (e) {
          log.error('net', event, e); // a bug in one click must never take the server down
          reply(fail(ERR.WRONG_STATE, 'Something went wrong. Try that again.'));
        }
      });
    }
    socket.on('disconnect', () => {
      const s = registry.unbind(socket.id);
      const party = s && registry.get(s.code);
      if (party && !registry.socketOf(s.token)) engine.disconnect(party, s.token);
    });
  };
}
