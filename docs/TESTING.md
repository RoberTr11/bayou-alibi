# TESTING

`npm run check` runs everything in about 55 seconds on Robert's machine (December 29, 2026). It should stay under a minute. Test files run side by side, so what counts is the slowest one: `act3random` (49 s in a full check) and `act2random` (42 s), then `act3offers` and `act3pieces` (46 s and 33 s). The three checks before the tests take 5 s. If it goes over, split a slow file in two before you cut any runs. While you work, run one file with `node --test tests/<name>.test.js`. Green before every commit.

| Part | Proves |
|---|---|
| `scripts/verify-rules.js` | file sizes, heartbeat, pinned Phaser, no deleted players, rules stay pure, browsers never import rules |
| `scripts/validate-data.js` | every id, node, exit and approach point exists; no dead ends; no clue nobody can learn |
| `tools/art/asset-report.js` | the art list matches the files |
| `tests/act1.test.js` | Act 1 can be finished by 1, 2, 3 and 4 players, and from 80 randomly wrecked games |
| `tests/act2.test.js` | everything in Act 2 can be found by 1 to 4 players; take out a key piece and it fails |
| `tests/act2offers.test.js` | all 256 combinations of Offers, to the end of Act 2 |
| `tests/act2random.test.js` | Act 2 can be finished after wrecking from any click |
| `tests/act3ends.test.js` | all three results with every Josie ending they can go with, reached by playing; all three acts in one go, by the shortest route and the longest; no browser is told how the trial came out |
| `tests/act3offers.test.js` | all 256 combinations of Offers, answered on Friday, to the last card |
| `tests/act3random.test.js` | Act 3 can be finished after wrecking from any click and in the middle of every scene, the river included, and the result never changes after the trial |
| `tests/act3pieces.test.js` | take out a key piece of Act 3, or a film, and the walkthrough notices |
| `tests/rules.test.js` | private notes, holds, links, testimony, ballots, dropouts, secrets |
| `tests/net.test.js` | the real server and sockets: join, late join, rejoin, floods, restore |
| `tests/oldsaves.test.js` | six saves made by the code that was online before Act 3 lose nothing and reach the last card. They are in `tests/fixtures/episode2/`. Never remake them with newer code |
| `tests/stalepage.test.js` | a page left open across a deploy asks to be reloaded, and an ordinary restart does not |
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
- For Act 3, `playAct3(g, { until, skip, josie })` from `tests/helpers/act3.js` goes from any point to the last card. `skip` leaves steps out, and `josie: 'book'` stops before the call. Once somebody has signed for Saturday, Friday's steps are passed over. **New Act 3 content gets a line in `STEPS`, and what it must leave behind goes in `LEAVES`.**
- `tests/helpers/ends.js` has Friday mornings to start from (`fridayMorning(n, 'full' | 'rushed')`), the shortest way through the game (`dash`), and `atTheEnd`, which says what has to be true at the last card.
- `tests/helpers/monkey.js` has the monkey. Act 3 gives it `more` moves (the wheel, the light and the radio). Two runs in three will `not` sign for Saturday, or they would never see the rest of Friday.
- `tests/heist.test.js` shows how to play an Act 2 scene on foot with one to four players.

## The two rules
1. **Every act gets a walkthrough and a monkey.** Copy `tests/helpers/act1.js`. If the monkey can wreck a game so the walkthrough cannot finish it, a player will.
2. **Every bug gets a test that failed first.**

## Testing by hand
`npm start`, four tabs, `?debug=1` on the address. Then `bayou.view` in the console shows that player's view and `bayou.send('travel:to', { locationId: 'cemetery' })` does anything a player could do. To jump: skip **all** the opening films first (jumping is refused while one plays), then `bayou.send('debug:jump', { act: 2, locationId: '...' })`. It also takes `flags` and `itemId`. Answer Tolliver's offers first, one per townie. Restart the server after changing data. Or `npm run demo` and open `dist/solo-demo.html` on your phone.
