# TESTING

`npm run check` runs everything in about half a minute. Most of that is `tests/act2.test.js`; while you work, run one file with `node --test tests/<name>.test.js`. Green before every commit.

| Part | Proves |
|---|---|
| `scripts/verify-rules.js` | file sizes, heartbeat, pinned Phaser, no deleted players, rules stay pure, browsers never import rules |
| `scripts/validate-data.js` | every id, node, exit and approach point exists; no dead ends; no clue nobody can learn |
| `tools/art/asset-report.js` | the art list matches the files |
| `tests/act1.test.js` | Act 1 can be finished by 1, 2, 3 and 4 players, and from 80 randomly wrecked games |
| `tests/act2.test.js` | everything in Act 2 can be found by 1 to 4 players, with all 256 combinations of Offers, and after wrecking from any click; take out a key piece and it fails |
| `tests/rules.test.js` | private notes, holds, links, testimony, ballots, dropouts, secrets |
| `tests/net.test.js` | the real server and sockets: join, late join, rejoin, floods, restore |
| `tests/data.test.js` | the data checker catches real mistakes |
| `tests/shared.test.js`, `tests/art.test.js` | helpers, art tools |

## Testing content without clicking
```js
import { localGame } from './helpers/local.js';
import { guide } from './helpers/act1.js';
const g = localGame(['remy', 'trey']);            // two players, fake clock, no server
g.as('remy', EV.PARTY_START); g.skipFilms();
const w = guide(g);
w.go('trey', 'parish_jail'); w.act('trey', 'payphone', 'use');
g.view('trey');                                   // exactly what Trey's browser would get
```

- `w.go()` goes through the Square until a place has been visited. For a room behind another place, use `w.exit(townie, exitId)` the first time.
- `w.talkOut()` takes the first choice every time, so it never ends if two nodes point at each other. Pass it a `pick`.
- For Act 2, `playAct2(g, { until: 'clinic' })` from `tests/helpers/act2.js` plays up to the end of a step and hands back a guide. Its `x.at(townie, place, target, verb)` finds its own way, rooms behind rooms included. **New Act 2 content gets a line in `STEPS` there.**
- `tests/heist.test.js` shows how to play an Act 2 scene on foot with one to four players.

## The two rules
1. **Every act gets a walkthrough and a monkey.** Copy `tests/helpers/act1.js`. If the monkey can wreck a game so the walkthrough cannot finish it, a player will.
2. **Every bug gets a test that failed first.**

## Testing by hand
`npm start`, four tabs, `?debug=1` on the address. Then `bayou.view` in the console shows that player's view and `bayou.send('travel:to', { locationId: 'cemetery' })` does anything a player could do. To jump: skip **all** the opening films first (jumping is refused while one plays), then `bayou.send('debug:jump', { act: 2, locationId: '...' })`. It also takes `flags` and `itemId`. Answer Tolliver's offers first, one per townie. Restart the server after changing data. Or `npm run demo` and open `dist/solo-demo.html` on your phone.
