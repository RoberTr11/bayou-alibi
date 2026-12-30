// The online transport: { emit(event, payload) -> Promise<ack>, on(event, fn), onStatus(fn) }.
import { EV, PROTOCOL_VERSION } from '/shared/protocol.js';
import { loadSession, installVisibilityRejoin } from './session.js';

export function socketNet() {
  const socket = io({ reconnectionAttempts: Infinity, reconnectionDelayMax: 5000 });
  const watchers = [];
  let knock = null;
  let stale = false; // this page was opened before a deploy: it has never heard of what the server has now
  const status = (s) => watchers.forEach((fn) => fn(stale && ['online', 'lost'].includes(s) ? 'stale' : s));
  const net = {
    online: true,
    on: (event, fn) => socket.on(event, fn),
    onStatus: (fn) => watchers.push(fn),
    emit: (event, payload = {}) => new Promise((resolve) => {
      if (!socket.connected) { resolve({ ok: false, code: 'OFFLINE', message: 'Reconnecting...' }); return; }
      socket.timeout(8000).emit(event, payload, (err, ack) => resolve(err ? { ok: false, code: 'TIMEOUT', message: 'No answer. Try again.' } : ack));
    }),
    async rejoin() {
      const s = loadSession();
      if (!s) return { ok: true, none: true };
      const r = await net.emit(EV.PARTY_REJOIN, s);
      status(r.ok ? 'online' : r.code === 'PARTY_NOT_FOUND' ? 'lost' : 'offline');
      // The server forgot us. Keep knocking: the moment the host restores the save, everyone is back in.
      clearTimeout(knock);
      if (r.code === 'PARTY_NOT_FOUND') knock = setTimeout(() => socket.connected && net.rejoin(), 4000);
      return r;
    },
  };
  let slow = setTimeout(() => status('waking'), 3000);
  socket.on('connect', () => { clearTimeout(slow); status('online'); net.rejoin(); });
  socket.on(EV.SERVER_HELLO, ({ protocol }) => { stale = protocol !== PROTOCOL_VERSION; if (stale) status('online'); });
  socket.on('disconnect', () => { status('offline'); slow = setTimeout(() => status('waking'), 9000); });
  installVisibilityRejoin(socket, () => net.rejoin());
  return net;
}
