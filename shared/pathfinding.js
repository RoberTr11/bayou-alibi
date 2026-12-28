// Grid A* over a location's walk polygons. Same code runs on server (authority) and client (preview).
import { pointInPolygon } from './geometry.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function buildGrid(location) {
  const { w, h } = location.size;
  const cell = location.walk.cell || 8;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const polys = location.walk.polys || [];
  const blockers = location.walk.blockers || [];
  const walkable = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cell + cell / 2;
      const y = r * cell + cell / 2;
      const inside = polys.some((p) => pointInPolygon(x, y, p));
      const blocked = blockers.some((p) => pointInPolygon(x, y, p));
      walkable[r * cols + c] = inside && !blocked ? 1 : 0;
    }
  }
  return { cell, cols, rows, walkable };
}

export function isWalkable(grid, x, y) {
  const c = Math.floor(x / grid.cell);
  const r = Math.floor(y / grid.cell);
  if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) return false;
  return grid.walkable[r * grid.cols + c] === 1;
}

export function nearestWalkableCell(grid, x, y, maxRadius = 16) {
  const c0 = Math.floor(x / grid.cell);
  const r0 = Math.floor(y / grid.cell);
  for (let rad = 0; rad <= maxRadius; rad++) {
    let best = null;
    let bestD = Infinity;
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad) continue;
        const c = c0 + dc;
        const r = r0 + dr;
        if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) continue;
        if (grid.walkable[r * grid.cols + c] !== 1) continue;
        const d = dc * dc + dr * dr;
        if (d < bestD) { bestD = d; best = { c, r }; }
      }
    }
    if (best) return best;
  }
  return null;
}

function makeHeap() {
  const a = [];
  const swap = (i, j) => { const t = a[i]; a[i] = a[j]; a[j] = t; };
  return {
    get size() { return a.length; },
    push(node) {
      a.push(node);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p].f <= a[i].f) break;
        swap(p, i);
        i = p;
      }
    },
    pop() {
      const top = a[0];
      const last = a.pop();
      if (a.length > 0) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1;
          const r = l + 1;
          let m = i;
          if (l < a.length && a[l].f < a[m].f) m = l;
          if (r < a.length && a[r].f < a[m].f) m = r;
          if (m === i) break;
          swap(i, m);
          i = m;
        }
      }
      return top;
    },
  };
}

function lineClear(grid, ax, ay, bx, by) {
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / (grid.cell / 2)));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    if (!isWalkable(grid, ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}

function smooth(grid, pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  let anchor = 0;
  for (let i = 2; i < pts.length; i++) {
    if (!lineClear(grid, pts[anchor][0], pts[anchor][1], pts[i][0], pts[i][1])) {
      out.push(pts[i - 1]);
      anchor = i - 1;
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// Returns [[x,y], ...] in world px (first = from, last = to or nearest walkable), or null if unreachable.
export function findPath(grid, from, to) {
  const s = nearestWalkableCell(grid, from[0], from[1]);
  const g = nearestWalkableCell(grid, to[0], to[1]);
  if (!s || !g) return null;
  const { cols, rows, cell } = grid;
  const startI = s.r * cols + s.c;
  const goalI = g.r * cols + g.c;
  const cost = new Float32Array(cols * rows).fill(Infinity);
  const came = new Int32Array(cols * rows).fill(-1);
  const closed = new Uint8Array(cols * rows);
  const heur = (c, r) => {
    const dx = Math.abs(c - g.c);
    const dy = Math.abs(r - g.r);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };
  const open = makeHeap();
  cost[startI] = 0;
  open.push({ i: startI, f: heur(s.c, s.r) });
  while (open.size > 0) {
    const { i } = open.pop();
    if (closed[i]) continue;
    closed[i] = 1;
    if (i === goalI) break;
    const c = i % cols;
    const r = (i - c) / cols;
    for (const [dc, dr] of DIRS) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const ni = nr * cols + nc;
      if (!grid.walkable[ni] || closed[ni]) continue;
      const diagonal = dc !== 0 && dr !== 0;
      if (diagonal && (!grid.walkable[r * cols + nc] || !grid.walkable[nr * cols + c])) continue;
      const next = cost[i] + (diagonal ? Math.SQRT2 : 1);
      if (next < cost[ni]) {
        cost[ni] = next;
        came[ni] = i;
        open.push({ i: ni, f: next + heur(nc, nr) });
      }
    }
  }
  if (goalI !== startI && came[goalI] === -1) return null;
  const cells = [];
  for (let i = goalI; i !== -1; i = came[i]) cells.push(i);
  cells.reverse();
  const centers = cells.map((i) => {
    const c = i % cols;
    return [c * cell + cell / 2, ((i - c) / cols) * cell + cell / 2];
  });
  const end = isWalkable(grid, to[0], to[1]) ? [to[0], to[1]] : centers[centers.length - 1];
  return smooth(grid, [[from[0], from[1]], ...centers.slice(1, -1), end]);
}
