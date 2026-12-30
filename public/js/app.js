// Wires transport, world and panels together. `net` is a socket online, or a local engine in the solo demo.
import { EV } from '/shared/protocol.js';
import { el, $, toast } from './ui/dom.js';
import { lobby } from './ui/lobby.js';
import { hud } from './ui/hud.js';
import { talkPanel } from './ui/talk.js';
import { notebook } from './ui/notebook.js';
import { filmPlayer } from './ui/film.js';
import { offerPanel } from './ui/offer.js';
import { riverPanel } from './ui/river.js';
import { createWorld } from './world/world.js';
import { useContent } from './art/faces.js';
import { saveSnapshot } from './net/session.js';
import { sfx } from './audio/synth.js';
import { settings, loadSettings, applySettings } from './settings.js';
import { createDebugDrawer } from './debug/drawer.js';

export function startApp(net, content) {
  useContent(content);
  const host = $('#app');
  loadSettings();          // comfort settings from localStorage, applied before anything draws
  applySettings();
  const app = { net, content, view: null, offset: 0, now: () => Date.now() + app.offset, settings };
  app.send = async (event, payload, quiet) => {
    const r = await net.emit(event, payload);
    if (!r.ok && !quiet && r.message) toast('', r.message, { bad: true });
    return r;
  };
  const front = lobby(app, host);
  app.film = filmPlayer(app);
  app.notebook = notebook(app);
  app.offer = offerPanel(app);
  app.river = riverPanel(app);
  let table = null; // built when play starts
  let ended = false;

  function buildTable() {
    const bar = el('div', { id: 'bar' });
    const stage = el('div', { id: 'stage' });
    const dock = el('div', { id: 'dock' });
    host.replaceChildren(bar, el('div', {}, stage), dock);
    app.world = createWorld(app, stage);
    const h = hud(app, bar, dock, stage);
    Object.assign(app, { openMenu: h.openMenu, openTownie: h.openTownie, closeMenu: h.closeMenu, holding: h.holding });
    table = { hud: h, talk: talkPanel(app, dock), talking: false };
    app.world.start();
  }

  function onView(v) {
    const before = app.view;
    app.view = v;
    app.offset = v.time - Date.now();
    if (v.status === 'LOBBY') { front.draw(); return; }
    if (!v.townies) return;
    if (!table) buildTable();
    if (!v.film?.mine && app.film.playing) app.film.stop();
    app.world.sync(v);
    table.hud.drawBar(v);
    if (v.talk) table.talk.draw(v);
    else { table.talk.reset(); table.hud.drawDock(v); }
    if (Boolean(v.talk) !== table.talking) { table.talking = Boolean(v.talk); app.world.resize(); app.closeMenu(); }
    app.notebook.sync(v, before);
    app.offer.sync(v);
    app.river.sync(v);
    if (!v.ending) ended = false; // an Episode 2 save opens up again on Friday
    if (v.ending && !v.film && !ended) { ended = true; app.notebook.finale(v.ending); }
  }

  let lastClue = null; // several of your townies can learn the same thing at once: say it once
  const NOTICE = {
    clue: (n) => { if (lastClue === n.clueId) return; lastClue = n.clueId; sfx.clue(); toast(`${n.townieId === app.view?.you.townieId ? 'You noticed' : `${content.townies[n.townieId].name.split(' ')[0]} noticed`}: ${n.title}`, n.text, { ms: 7500 }); },
    item: (n) => { sfx.item(); toast('Got it', n.title); },
    pin: (n) => { sfx.tap(); if (n.cb) sfx.radio(); toast(`${n.by} pinned a note${n.cb ? ' over the CB' : ''}`, n.title); },
    deduction: (n) => { sfx.deduce(); setTimeout(() => app.notebook.solved(n), 60); }, // the matching view lands right after
    wrong: (n) => { sfx.wrong(); toast(n.title, n.text, { bad: true }); },
  };
  net.on(EV.VIEW, onView);
  net.on(EV.NOTICE, (n) => NOTICE[n.kind]?.(n));
  net.on(EV.SAY, (s) => app.world?.say(s.who, s.text));
  net.on(EV.CHAT, (c) => { if (c.radio && app.river.heard(c)) sfx.radio(); else if (c.radio) { sfx.radio(); toast(`CB: ${c.name}`, c.text); } else app.world?.say(c.who, c.text); });
  net.on(EV.EMOTE, (e) => app.world?.say(e.who, { wave: 'Hey!', laugh: 'Ha!', shrug: 'Beats me.', point: 'That.', scared: 'Nope.', cheer: 'Yes!' }[e.emote]));
  net.on(EV.PING, (p) => app.world?.ping(p.x, p.y, p.who));
  net.on(EV.BEAT, (b) => app.film.play(b));
  net.on(EV.CUE, (c) => (c.key === 'board' ? app.notebook.open('board') : sfx[c.key]?.()));
  net.on(EV.SNAPSHOT, ({ snapshot }) => saveSnapshot(snapshot));
  createDebugDrawer(app).mount();
  front.draw();
  return { app, reload: () => location.reload() };
}
