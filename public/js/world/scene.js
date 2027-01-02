// The Phaser scene: backdrop, props, people, camera, clicks. It draws the latest view and nothing else.
import { positionAlongPath } from '/shared/geometry.js';
import { canvas, brush } from '../art/kit.js';
import { snap } from '../art/palette.js';
import * as town from '../art/scenesTown.js';
import * as dark from '../art/scenesDark.js';
import * as boat from '../art/scenesBoat.js';
import * as free from '../art/scenesFree.js';
import { paintSprite, FRAME } from '../art/people.js';
import { artFile, artWalk } from '../art/files.js';
import { cells, heading, pose } from './gait.js';
import { sfx, ambience } from '../audio/synth.js';

const PAINT = { ...town, ...dark, ...boat, ...free };

export function makeScene(app) {
  return class World extends Phaser.Scene {
    create() {
      this.people = new Map();
      this.flies = [];
      this.loc = null;
      this.held = null; // the pointer that is down, if it may be a hold
      this.input.on('pointerdown', (p) => { if (p.leftButtonDown()) { this.held = p; app.world.press(...this.under(p)); } });
      this.input.on('pointerup', (p) => { if (!this.letGo(p) && p.getDistance() < 14) app.world.click(p.worldX, p.worldY); });
      this.input.on('pointerupoutside', (p) => this.letGo(p));
      this.game.events.on('blur', () => { this.held = null; app.world.stopHold(); });
      this.input.on('pointermove', (p) => app.world.hover(p.worldX, p.worldY));
      app.world.ready(this);
    }

    // Where a pointer is in the world right now, even if only the camera has moved.
    under(p) { return [p.x + this.cameras.main.scrollX, p.y]; }

    letGo(p) {
      if (p !== this.held) return false;
      this.held = null;
      return app.world.release(...this.under(p));
    }

    paintLocation(id) {
      const key = `bg/${id}`;
      if (this.textures.exists(key)) return key;
      let c = artFile(key);
      if (!c) {
        const { w, h } = app.content.locations[id].size;
        const [made, ctx] = canvas(w, h);
        PAINT[id](brush(ctx), w);
        snap(ctx, w, h);
        c = made;
      }
      this.textures.addCanvas(key, c);
      return key;
    }

    paintProp(p, open) {
      const key = `prop/${p.key}_${open ? 'open' : 'shut'}`;
      if (!this.textures.exists(key)) {
        let c = artFile(key);
        if (!c) { const [made, ctx] = canvas(p.w, p.h); PAINT[p.key](brush(ctx), open); snap(ctx, p.w, p.h); c = made; }
        this.textures.addCanvas(key, c);
      }
      return key;
    }

    sheet(id, spec) {
      const key = `sheet/${id}`;
      if (!this.textures.exists(key)) {
        const tex = this.textures.addCanvas(key, artFile(key) ?? paintSprite(spec));
        for (const c of cells(artWalk(key))) tex.add(c.name, 0, c.col * FRAME.w, c.row * FRAME.h, FRAME.w, FRAME.h);
      }
      return key;
    }

    sync(view) {
      const loc = app.content.locations[view.locationId];
      if (this.loc !== loc) {
        this.children.removeAll(true);
        this.people.clear();
        this.loc = loc;
        this.add.image(0, 0, this.paintLocation(loc.id)).setOrigin(0).setDepth(-10);
        this.props = loc.props.map((p) => ({ p, img: this.add.image(p.x, p.y, this.paintProp(p, false)).setOrigin(0).setDepth(-5) }));
        this.cameras.main.setBounds(0, 0, loc.size.w, 360);
        this.flies = loc.mood === 'night' || loc.mood === 'dusk'
          ? Array.from({ length: 14 }, () => ({ o: this.add.rectangle(0, 0, 2, 2, 0xf2dfaa).setDepth(400), x: Math.random() * loc.size.w, y: 170 + Math.random() * 130, s: Math.random() * 9 })) : [];
        ambience(loc.mood);
        this.jump = true;
      }
      for (const { p, img } of this.props) img.setTexture(this.paintProp(p, view.targets.some((t) => t.id === p.openWhen)));
      const wanted = new Map();
      for (const t of view.townies) if (t.locationId === view.locationId) wanted.set(t.id, { ...t, spec: app.content.townies[t.id].sprite });
      for (const n of loc.targets) if (n.npc && view.targets.some((t) => t.id === n.id)) wanted.set(n.id, { id: n.id, x: n.pos[0], y: n.pos[1], facing: n.facing ?? 'right', spec: app.content.sprites[n.sprite], npc: true });
      for (const [id, a] of this.people) if (!wanted.has(id)) { a.img.destroy(); a.shade.destroy(); this.people.delete(id); }
      for (const [id, d] of wanted) {
        let a = this.people.get(id);
        if (!a) {
          a = { shade: this.add.ellipse(0, 0, d.spec.giant ? 70 : 30, 7, 0x0b1214, 0.4), img: this.add.sprite(0, 0, this.sheet(id, d.spec)).setOrigin(0.5, 0.98) };
          if (d.spec.ghost) { a.img.setAlpha(0.82); a.shade.setVisible(false); }
          a.walk = artWalk(`sheet/${id}`);
          a.dir = a.walk || d.facing === 'left' ? d.facing : 'right';
          this.people.set(id, a);
        }
        a.data = d;
      }
    }

    update(time) {
      if (!this.loc) return;
      const now = app.now();
      const { scale } = this.loc;
      for (const [id, a] of this.people) {
        const d = a.data;
        let { x, y } = d;
        let moving = false;
        if (d.walk) {
          const p = positionAlongPath(d.walk.path, d.walk.speed, now - d.walk.t0);
          ({ x, y } = p);
          if (!p.done) {
            moving = true;
            a.t0 ??= d.walk.t0; // a new click in mid-stride carries on from the same foot
            a.dir = heading(p.dx, a.walk ? p.dy : 0, a.dir); // three-frame people only know left and right
          }
        }
        if (!moving) a.t0 = null;
        const { frame, flip, half } = pose(a.walk, a.dir, moving ? now - a.t0 : null);
        if (moving && half !== a.half && id === app.view.you.townieId) sfx.step();
        a.half = half;
        const s = Phaser.Math.Linear(scale.far, scale.near, Phaser.Math.Clamp((y - scale.yFar) / (scale.yNear - scale.yFar), 0, 1));
        const lift = d.spec.ghost ? Math.sin(time / 420) * 4 - 6 : 0;
        a.img.setPosition(Math.round(x), Math.round(y + lift)).setScale(s).setDepth(y).setFlipX(flip).setFrame(frame);
        a.shade.setPosition(x, y).setScale(s).setDepth(y - 0.5);
        a.x = x;
        a.y = y;
        a.top = y - (d.spec.giant ? 74 : 84) * s;
      }
      for (const f of this.flies) f.o.setPosition(f.x + Math.sin(time / 1300 + f.s) * 30, f.y + Math.cos(time / 900 + f.s * 2) * 16).setVisible(Math.sin(time / 500 + f.s * 3) > 0.1);
      this.follow();
      if (this.held) app.world.aim(...this.under(this.held));
      app.world.frame();
    }

    follow() {
      const cam = this.cameras.main;
      const me = this.people.get(app.view.you.townieId);
      if (!me) return;
      const want = Phaser.Math.Clamp(me.x - cam.width / 2, 0, Math.max(0, this.loc.size.w - cam.width));
      cam.scrollX = this.jump ? want : cam.scrollX + (want - cam.scrollX) * 0.09;
      this.jump = false;
    }
  };
}




