// server.js: boot only. Game rules live in game/, socket plumbing in server/.
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from 'socket.io';
import { EV, PROTOCOL_VERSION } from './shared/protocol.js';
import { publicContent } from './game/content.js';
import { loadContent } from './server/loader.js';
import { createNet } from './server/net.js';
import { log } from './server/log.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';
const EPOCH = Date.now(); // changes on every restart, so browsers can tell the server was wiped

const app = express();
const httpServer = http.createServer(app);

// Heartbeat invariants: do not change (.kilocode/rules/01-architecture.md).
const io = new Server(httpServer, {
  pingTimeout: 60000,
  pingInterval: 25000,
  maxHttpBufferSize: 1e6,
});

const content = loadContent(path.join(root, 'data'));
const attach = createNet(io, content, EPOCH);

app.get('/healthz', (_req, res) => res.type('text').send('ok'));
// data/ is never served: it holds the solution. Browsers get shapes and names only.
app.get('/content.json', (_req, res) => res.json(publicContent(content)));
app.get('/assets.json', (_req, res) => res.sendFile(path.join(root, 'data/assets.json')));
app.use('/shared', express.static(path.join(root, 'shared')));
app.use('/vendor', express.static(path.join(root, 'node_modules/phaser/dist')));
app.use(express.static(path.join(root, 'public')));

io.on('connection', (socket) => {
  socket.emit(EV.SERVER_HELLO, { epoch: EPOCH, protocol: PROTOCOL_VERSION });
  attach(socket);
});

httpServer.listen(PORT, HOST, () => log.info('server', 'listening', { host: HOST, port: PORT, epoch: EPOCH }));
