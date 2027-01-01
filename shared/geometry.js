// Pure geometry helpers shared by client and server.
export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const crosses = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

// The ground is seen almost edge on, so a step into the picture covers fewer pixels than a step across it.
// One pixel up or down counts as this many pixels of walking.
export const DEPTH = 2;
const ground = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, (by - ay) * DEPTH);

/** Walking distance along a path, in sideways pixels. */
export function pathLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += ground(points[i - 1], points[i]);
  }
  return len;
}

// Where is an actor after walking `elapsedMs` along `points` at `speed` px/sec?
export function positionAlongPath(points, speed, elapsedMs) {
  if (points.length === 0) return null;
  let remaining = (speed * Math.max(0, elapsedMs)) / 1000;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const seg = ground(points[i - 1], points[i]);
    if (remaining <= seg) {
      const t = seg === 0 ? 1 : remaining / seg;
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, done: false, dx: bx - ax, dy: by - ay };
    }
    remaining -= seg;
  }
  const last = points[points.length - 1];
  return { x: last[0], y: last[1], done: true, dx: 0, dy: 0 };
}

export function facingFromDelta(dx, dy, previous = 'right') {
  if (dx === 0 && dy === 0) return previous;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}
