// Online entry point.
import { socketNet } from './net/socket.js';
import { preloadArt } from './art/files.js';
import { startApp } from './app.js';
import { el, $ } from './ui/dom.js';

const banner = el('div', { id: 'banner', class: 'hide', role: 'status' });
document.body.append(banner);
const show = (text) => { banner.textContent = text; banner.classList.toggle('hide', !text); };

const net = socketNet();
net.onStatus((s) => show({
  waking: 'Waking the server. The free plan naps when nobody plays; this takes about a minute.',
  offline: 'Reconnecting...',
  lost: 'The server restarted and forgot this party. The host can reload this page and choose "Restore your save". Everyone else: just wait here.',
}[s] ?? ''));

$('#app').append(el('.lobby', {}, el('h1', {}, 'Bayou Alibi'), el('p', {}, 'Opening the drive-in...')));
const [content, assets] = await Promise.all(['/content.json', '/assets.json'].map((u) => fetch(u).then((r) => r.json())));
await preloadArt(assets);
const { app } = startApp(net, content);
net.rejoin(); // ask for a fresh view now that somebody is listening
if (new URLSearchParams(location.search).has('debug')) window.bayou = app;
