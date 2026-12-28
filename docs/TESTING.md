# TESTING

`npm run check` runs everything in a few seconds. Green before every commit.

| Part | Proves |
|---|---|
| `scripts/verify-rules.js` | file sizes, heartbeat, pinned Phaser, no deleted players, rules stay pure, browsers never import rules |
| `scripts/validate-data.js` | every id, node, exit and approach point exists; no dead ends; no clue nobody can learn |
| `tools/art/asset-report.js` | the art list matches the files |
| `tests/act1.test.js` | Act 1 can be finished by 1, 2, 3 and 4 players, and from 80 randomly wrecked games |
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

## The two rules
1. **Every act gets a walkthrough and a monkey.** Copy `tests/helpers/act1.js`. If the monkey can wreck a game so the walkthrough cannot finish it, a player will.
2. **Every bug gets a test that failed first.**

## Testing by hand
`npm start`, four tabs, `?debug=1` on the address. Then `bayou.view` in the console shows that player's view and `bayou.send('travel:to', { locationId: 'cemetery' })` does anything a player could do. Or `npm run demo` and open `dist/solo-demo.html` on your phone.
