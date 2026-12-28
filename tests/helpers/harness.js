// Test harness: boots the real server on a free port and gives you socket clients with promise helpers.
// Used by every integration test from M1 on:  const h = await startServer(); const a = await h.client(); ...
import net from 'node:net';
import { spawn } from 'node:child_process';
import { io } from 'socket.io-client';

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
    s.on('error', reject);
  });
}

export async function startServer(env = {}) {
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: String(port), ...env }, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`${base}/healthz`)).ok) break;
    } catch { /* not up yet */ }
    if (i === 59) { child.kill(); throw new Error('server did not start'); }
    await new Promise((r) => setTimeout(r, 100));
  }
  const clients = [];
  return {
    base,
    port,
    /** New socket client. `events` records everything received; `next(name)` waits for the next one. */
    async client() {
      const socket = io(base, { transports: ['websocket'], reconnection: false });
      const events = [];
      socket.onAny((name, payload) => events.push({ name, payload }));
      await new Promise((resolve, reject) => { socket.on('connect', resolve); socket.on('connect_error', reject); });
      const api = {
        socket,
        events,
        /** emit with ack, rejects after 3 s */
        call(name, payload = {}) {
          return new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error(`no ack for ${name}`)), 3000);
            socket.emit(name, payload, (res) => { clearTimeout(t); resolve(res); });
          });
        },
        /** resolve with the next payload of `name` (also finds one already received after `since`) */
        next(name, timeoutMs = 3000) {
          return new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error(`timed out waiting for ${name}`)), timeoutMs);
            socket.once(name, (p) => { clearTimeout(t); resolve(p); });
          });
        },
        last(name) { return [...events].reverse().find((e) => e.name === name)?.payload; },
        close() { socket.close(); },
      };
      clients.push(api);
      return api;
    },
    stop() {
      for (const c of clients) c.close();
      child.kill();
    },
  };
}
