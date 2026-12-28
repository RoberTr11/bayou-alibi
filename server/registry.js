// All parties in memory, plus which socket belongs to which player. Nothing is written to disk.
import { randomBytes, randomInt } from 'node:crypto';
import { LIMITS } from '../shared/protocol.js';
import { connected } from '../game/state.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O: they get misread over the phone

export function createRegistry() {
  const parties = new Map(); // code -> { party, idleSince }
  const seats = new Map(); // socket.id -> { code, token }
  const sockets = new Map(); // token -> socket.id

  return {
    newToken: () => randomBytes(18).toString('base64url'),
    newCode() {
      let code;
      do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (parties.has(code));
      return code;
    },
    add(party) { parties.set(party.code, { party, idleSince: null }); },
    get: (code) => parties.get(code)?.party ?? null,
    get size() { return parties.size; },
    bind(socketId, code, token) {
      const old = sockets.get(token);
      if (old && old !== socketId) seats.delete(old); // the same player opened a second tab: newest wins
      seats.set(socketId, { code, token });
      sockets.set(token, socketId);
      return old && old !== socketId ? old : null;
    },
    unbind(socketId) {
      const seat = seats.get(socketId);
      seats.delete(socketId);
      if (seat && sockets.get(seat.token) === socketId) sockets.delete(seat.token);
      return seat ?? null;
    },
    seatOf: (socketId) => seats.get(socketId) ?? null,
    socketOf: (token) => sockets.get(token) ?? null,
    // Drops parties nobody has been connected to for half a day.
    sweep(now, onDrop) {
      for (const [code, entry] of parties) {
        if (connected(entry.party).length > 0) entry.idleSince = null;
        else entry.idleSince ??= now;
        if (entry.idleSince !== null && now - entry.idleSince > LIMITS.PARTY_IDLE_EXPIRE_MS) { parties.delete(code); onDrop?.(code); }
      }
    },
  };
}
