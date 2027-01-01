// Which picture of a person to show. Pure, so it can be tested without a browser.
// A sheet with a "walk" entry in data/assets.json has one row per direction and any number of frames.
// Every other sheet has three frames facing right (stand, step, other step) and is mirrored to face left.
const LOOP_MS = 600; // one full walk, two steps
const DRAWN = [1, 0, 2, 0];
// Clockwise from the right, because y grows downwards on screen.
const COMPASS = ['right', 'down_right', 'down', 'down_left', 'left', 'up_left', 'up', 'up_right'];

/** The direction a person is walking in, or `previous` when they are not moving. */
export function heading(dx, dy, previous = 'right') {
  if (dx === 0 && dy === 0) return previous;
  return COMPASS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
}

/** The cells to cut a sheet into: { name, col, row }. */
export function cells(walk) {
  if (!walk) return [0, 1, 2].map((i) => ({ name: `f${i}`, col: i, row: 0 }));
  return walk.dirs.flatMap((d, row) => Array.from({ length: walk.frames }, (_, col) => ({ name: `${d}_${col}`, col, row })));
}

/** elapsed: ms since this person set off, or null when standing. `half` changes each time a foot lands. */
export function pose(walk, dir, elapsed) {
  const loop = walk?.loopMs ?? LOOP_MS;
  const phase = elapsed === null ? 0 : (Math.max(0, elapsed) % loop) / loop;
  const half = elapsed === null ? null : Math.floor(phase * 2);
  if (!walk) return { frame: `f${elapsed === null ? 0 : DRAWN[Math.floor(phase * 4)]}`, flip: dir.endsWith('left'), half };
  const row = Math.max(0, walk.dirs.indexOf(dir));
  const frame = elapsed === null ? walk.stand[row] : `${walk.dirs[row]}_${Math.floor(phase * walk.frames)}`;
  return { frame, flip: false, half };
}
