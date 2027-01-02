// Press and hold to keep walking towards the pointer. Pure, so it can be tested without a browser.
const HOLD_MS = 200; // shorter than this is an ordinary click
const EVERY_MS = 200; // the server allows 8 moves a second (LIMITS.RATE_PER_SEC), so stay well under
const NUDGE = 6; // pixels. A pointer that has barely moved is not a new place to go

/** walk(x, y) is called with places in the world: the first once the press counts as a hold, then as the pointer moves. */
export function createHold(walk) {
  let since = null; // when the button went down, or null when nothing is held
  let last = null; // { x, y, at } of the last place asked for

  const go = (now, x, y) => {
    if (last && Math.hypot(x - last.x, y - last.y) < NUDGE) return;
    last = { x, y, at: now };
    walk(x, y);
  };

  return {
    press(now) { since = now; last = null; },
    /** Call every frame: the camera moves under a pointer that is standing still. */
    aim(now, x, y) {
      if (since === null || now - since < HOLD_MS || (last && now - last.at < EVERY_MS)) return;
      go(now, x, y);
    },
    /** Let go: finish the walk at the pointer. True if this was a hold, so it is not a click as well. */
    release(now, x, y) {
      const held = since !== null && last !== null;
      if (held) go(now, x, y);
      since = null;
      return held;
    },
    stop() { since = null; },
  };
}
