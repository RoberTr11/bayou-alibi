// A page left open across a deploy is still the old page. "Just wait here" would walk it into places it has never heard of,
// so it has to say "reload" instead. The server has always sent its version in server:hello; this is the page listening.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { EV, PROTOCOL_VERSION } from '../shared/protocol.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const shared = { name: 'shared', setup: (b) => b.onResolve({ filter: /^\/shared\// }, (a) => ({ path: path.join(root, a.path) })) };
const { outputFiles } = await build({ entryPoints: [path.join(root, 'public/js/net/socket.js')], bundle: true, format: 'esm', write: false, plugins: [shared] });
const { socketNet } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

/** The page's own transport on a pretend socket. Returns what the banner would have been told, in order. */
function page(t) {
  const on = {};
  const socket = { connected: true, on: (event, fn) => { on[event] = fn; }, timeout: () => ({ emit() {} }), emit() {}, connect() {} };
  const before = { io: globalThis.io, document: globalThis.document, sessionStorage: globalThis.sessionStorage };
  Object.assign(globalThis, { io: () => socket, document: { addEventListener() {} }, sessionStorage: { getItem: () => null } });
  t.after(() => Object.assign(globalThis, before));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const seen = [];
  socketNet().onStatus((s) => seen.push(s));
  return { seen, fire: (event, payload) => on[event]?.(payload) };
}

test('a page older or newer than the server asks to be reloaded, and goes on asking', (t) => {
  const { seen, fire } = page(t);
  for (const protocol of [PROTOCOL_VERSION + 1, PROTOCOL_VERSION - 1]) {
    fire('connect');
    fire(EV.SERVER_HELLO, { epoch: 2, protocol });
    assert.equal(seen.at(-1), 'stale');
    fire('connect'); // the banner must not be wiped by "you are online"
    assert.equal(seen.at(-1), 'stale');
  }
});

test('an ordinary restart does not', (t) => {
  const { seen, fire } = page(t);
  fire('connect');
  fire(EV.SERVER_HELLO, { epoch: 2, protocol: PROTOCOL_VERSION });
  assert.deepEqual(seen, ['online']);
});
