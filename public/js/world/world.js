// Glue between the Phaser scene and the page: sizing, hit testing, labels and speech bubbles.
import { EV } from '/shared/protocol.js';
import { makeScene } from './scene.js';
import { createHold } from './hold.js';
import { el } from '../ui/dom.js';
import { sfx } from '../audio/synth.js';

const GROUND = 230; // above this a click on nothing is the sky or a wall

export function createWorld(app, stage) {
  const over = el('div', { id: 'over' });
  let scene = null;
  let game = null;
  let viewW = 640;
  const marks = new Map(); // key -> { node, at() }
  const bubbles = new Map();
  let hoverId = null;
  let pinging = false;
  let heldAt = null; // the location a hold began in
  const hold = createHold((x, y) => { app.closeMenu(); walkTo(x, y); });

  const world = {
    showNames: false,
    ready(s) { scene = s; if (app.view?.townies) scene.sync(app.view); },
    start() {
      stage.append(over);
      const { w, h } = measure();
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: stage, width: viewW, height: 360, pixelArt: true, roundPixels: true, backgroundColor: '#0b1214',
        scale: { mode: Phaser.Scale.NONE }, scene: makeScene(app), audio: { noAudio: true }, banner: false,
      });
      fit(w, h);
      new ResizeObserver(() => { const m = measure(); fit(m.w, m.h); }).observe(document.body);
    },
    resize() { if (game) { const m = measure(); fit(m.w, m.h); } },
    sync(view) { if (scene) { scene.sync(view); buildMarks(view); } },
    frame() { place(); },
    click, hover(x, y) { hoverId = hit(x, y)?.id ?? null; },
    press(x, y) {
      if (pinging || busy() || y <= GROUND || hit(x, y)) { hold.stop(); return; } // a hold begins on open ground
      heldAt = scene.loc;
      hold.press(performance.now());
    },
    aim(x, y) { if (busy() || scene.loc !== heldAt) hold.stop(); else hold.aim(performance.now(), x, y); },
    release: (x, y) => hold.release(performance.now(), x, y),
    stopHold: () => hold.stop(),
    say(who, text) {
      bubbles.get(who)?.node.remove();
      const node = el('.bubble', {}, text);
      over.append(node);
      const b = { node, until: performance.now() + 1700 + text.length * 52 };
      bubbles.set(who, b);
    },
    ping(x, y, who) {
      sfx.ping();
      const node = el('.ring', { title: who });
      over.append(node);
      marks.set(`ping${performance.now()}`, { node, at: () => [x, y], until: performance.now() + 3000 });
    },
    armPing() { pinging = true; },
    screenOf(x, y) { const k = stage.clientWidth / viewW; return [(x - scene.cameras.main.scrollX) * k, y * k]; },
  };

  // A tall phone sees a narrower slice of the world instead of a tiny one.
  function measure() {
    const w = stage.parentElement.clientWidth;
    const vh = window.innerHeight;
    const talking = Boolean(app.view?.talk);
    const tall = vh > w;
    const h = Math.round(tall ? Math.min(w * 1.04, vh * (talking ? 0.33 : 0.5)) : Math.min((w * 9) / 16, vh * (talking ? 0.44 : 0.62)));
    return { w, h };
  }

  function fit(w, h) {
    viewW = Math.round(Math.max(330, Math.min(640, (360 * w) / h)));
    const cssH = Math.round((w * 360) / viewW);
    stage.style.height = `${Math.min(h, cssH)}px`;
    const cw = Math.round((stage.clientHeight * viewW) / 360);
    stage.style.width = `${Math.min(w, cw)}px`;
    stage.style.margin = '0 auto';
    game.scale.resize(viewW, 360);
    game.canvas.style.width = `${stage.clientWidth}px`;
    game.canvas.style.height = `${stage.clientHeight}px`;
    game.scale.refresh();
    if (scene) { scene.cameras.main.setSize(viewW, 360); scene.jump = true; }
  }

  const inside = ([x, y, w, h], px, py, pad = 0) => px >= x - pad && px <= x + w + pad && py >= y - pad && py <= y + h + pad;

  function hit(x, y) {
    if (!scene?.loc) return null;
    const { loc } = scene;
    const all = [...scene.people].filter(([id]) => id !== app.view.you.townieId)
      .filter(([, a]) => inside([a.x - (a.data.spec.giant ? 34 : 17), a.top, a.data.spec.giant ? 68 : 34, a.y - a.top], x, y, 4)).sort((p, q) => q[1].y - p[1].y);
    // Friends stand in front of things all day. They only win the tap when you are handing them something.
    const npc = all.find(([, a]) => a.data.npc);
    const friend = all.find(([, a]) => !a.data.npc);
    if (friend && app.holding?.()) return { kind: 'townie', id: friend[0] };
    if (npc) return { kind: 'target', id: npc[0] };
    const live = new Set(app.view.targets.map((t) => t.id));
    const spots = loc.targets.filter((t) => t.rect && live.has(t.id) && inside(t.rect, x, y, Math.max(0, 22 - Math.min(t.rect[2], t.rect[3]) / 2))).sort((a, b) => a.rect[2] * a.rect[3] - b.rect[2] * b.rect[3]);
    if (spots[0]) return { kind: 'target', id: spots[0].id };
    const exit = loc.exits.find((e) => inside(e.rect, x, y, 10));
    if (exit) return { kind: 'exit', id: exit.id };
    return friend ? { kind: 'townie', id: friend[0] } : null;
  }

  const busy = () => Boolean((app.view.talk && !app.view.talk.outside) || app.view.film?.mine || app.view.river);
  const walkTo = (x, y) => app.send(EV.MOVE_TO, { x, y: Math.max(y, scene.loc.scale.yFar + 8) }, true);

  function click(x, y) {
    app.closeMenu();
    if (pinging) { pinging = false; app.send(EV.PING_PLACE, { x, y }); return; }
    if (app.view.talk && !app.view.talk.outside) return;
    const h = hit(x, y);
    if (!h) { if (y > GROUND) walkTo(x, y); return; }
    if (h.kind === 'exit') { app.send(EV.EXIT_USE, { exitId: h.id }); return; }
    if (h.kind === 'townie') { app.openTownie(h.id); return; }
    app.openMenu(h.id, world.screenOf(x, y));
  }

  function buildMarks(view) {
    for (const [k, m] of marks) if (!m.until) { m.node.remove(); marks.delete(k); }
    const add = (key, node, at) => { over.prepend(node); marks.set(key, { node, at }); };
    for (const t of view.targets) {
      const def = scene.loc.targets.find((x) => x.id === t.id);
      const at = def.npc ? () => { const a = scene.people.get(t.id); return a ? [a.x, a.top - 6] : [0, -99]; } : () => [def.rect[0] + def.rect[2] / 2, def.rect[1] + def.rect[3] / 2];
      if (t.fresh) add(`s${t.id}`, el('.spark', {}, '!'), () => { const [x, y] = at(); return [x, y - (def.npc ? 34 : 20)]; });
      else if (!def.npc) add(`d${t.id}`, el('.dot'), at);
      add(`n${t.id}`, el('.tag', {}, def.name), at);
      marks.get(`n${t.id}`).name = t.id;
    }
    for (const t of view.townies) {
      if (t.locationId !== view.locationId || t.id === view.you.townieId) continue;
      const who = view.players.find((p) => p.pid === t.pid)?.name ?? app.content.townies[t.id].name.split(' ')[0];
      add(`t${t.id}`, el('.tag', {}, t.hold ? `${who} (holding)` : who), () => { const a = scene.people.get(t.id); return a ? [a.x, a.top - 4] : [0, -99]; });
      marks.get(`t${t.id}`).name = t.id;
    }
    for (const e of scene.loc.exits) add(`e${e.id}`, el('.tag.exit', {}, e.label), () => [e.rect[0] + e.rect[2] / 2, e.rect[1] - 6]);
  }

  const settle = (node, x, y) => {
    const w = node.offsetWidth;
    const cx = Math.max(3, Math.min(stage.clientWidth - w - 3, x - w / 2));
    node.style.transform = `translate(${Math.round(cx)}px, ${Math.round(Math.max(2, y - node.offsetHeight))}px)`;
  };

  function place() {
    const now = performance.now();
    for (const [k, m] of marks) {
      if (m.until && now > m.until) { m.node.remove(); marks.delete(k); continue; }
      if (m.name) m.node.style.visibility = world.showNames || hoverId === m.name ? 'visible' : 'hidden';
      const [x, y] = world.screenOf(...m.at());
      const off = x < -30 || x > stage.clientWidth + 30;
      m.node.style.display = off ? 'none' : '';
      if (off) continue;
      if (m.node.classList.contains('tag')) settle(m.node, x, y);
      else m.node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    for (const [who, b] of bubbles) {
      const a = scene.people.get(who);
      if (!a || now > b.until) { b.node.remove(); bubbles.delete(who); continue; }
      settle(b.node, ...world.screenOf(a.x, a.top - 4));
    }
  }
  return world;
}
