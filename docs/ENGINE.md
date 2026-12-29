# ENGINE: how the game works inside

Read this before changing code. For writing content you only need `docs/DATA_SCHEMAS.md`.

## 1. One click, start to finish
1. The browser calls `app.send(EV.ACT, { targetId, verb })`.
2. `server/net.js` rate-limits it, finds the party and calls `engine.handle(party, token, event, payload)`.
3. `game/engine.js` validates the payload, checks the party is in a state where that is allowed, and runs one handler.
4. The handler changes `party` (plain JSON) and may send **moments** (a line of speech, a notice, a sound).
5. The engine **flushes**: tidies conversations, counts votes, advances films, then sends every connected player their own **view**.
6. The browser replaces `app.view` and redraws.

A handler returns `ok(data)` or `fail(ERR.X, 'Words a player can read.')`. A failure message is shown to the player, so write it for them.

## 2. Files
| File | Owns |
|---|---|
| `game/engine.js` | dispatch, locks, flush |
| `game/state.js` | party shape, seats, swapping, followers, save and restore |
| `game/view.js` | **what each player may see.** Anything not in here is a secret |
| `game/world.js` | walking, exits, travel, hotspots, pockets |
| `game/talk.js` | conversations, testimony, reads, the floor |
| `game/board.js` | pins, links, deductions, ballots |
| `game/script.js` | films |
| `game/offers.js` | Tolliver's private offers: `party.offers`, the pin guard, confessing |
| `game/effects.js` | every `op` the data can use |
| `game/content.js` | indexes data; `publicContent` decides what browsers may download |
| `server/net.js` | sockets, seats, timers, snapshots. No rules |
| `server/registry.js` | parties in memory, socket to seat |
| `public/js/app.js` | wires it together |
| `public/js/world/` | `scene.js` draws, `world.js` handles taps, labels and bubbles |
| `public/js/ui/` | one file per panel |
| `public/js/art/` | placeholder painter, real-art loader |

## 3. Party
```
{ v, code, status: LOBBY|PLAYING, hostPid, act,
  players:  { [token]: { token, pid, name, townieId, connected, lastSeen } },
  townies:  { [id]: { id, locationId, x, y, facing, walk, intent, inventory[], notes[], follow, hold } },
  flags{}, states{}, visited[], once[],
  board:    { pins: [{ id, by, cb }], deductions[], proposal, coldPid },
  talks:    { [locationId]: { id, node, floor, page, reply, patience, suggest, pressed } },
  vote, cutscene, queue[], hints{} }
```
- **Players are seats. Townies are bodies.** A player holds one townie. Pockets, notes and position belong to the townie.
- `token` is a password. It never leaves the server except to its owner. Everyone else sees `pid`.
- `follow` is a `pid`, or `"stay"`. `hold` is set by the `hold` effect and dropped the moment that townie moves.

## 4. Walking
The server plans the path, stores `{ path, speed, t0 }` and sets one timer for arrival. Browsers animate from the same three values and the server clock. Nothing is sent while walking. An `intent` (use this, leave by that) runs on arrival and checks its conditions again.

## 5. Films
A film is a list of beats. The engine sends one beat, browsers play it and answer `script:done`. The next beat starts when everyone still connected has answered, or after 45 seconds. More than half can skip. A beat marked `keep` (a private letter) cannot be skipped for others. `audience: "townie:delphine"` plays only for whoever holds her.

## 6. Reconnects, saves, restarts
- A dropped player keeps their seat. Their townie follows the host and anyone may swap into it.
- `rejoin` needs the token from `sessionStorage`. Lost it? Join again with the same name.
- The host gets a `snapshot` at most every five seconds and keeps it in `localStorage`. Restoring rebuilds the party under the same code. Other browsers retry every four seconds by themselves.

## 7. The solo demo
`npm run demo` writes `dist/solo-demo.html`: same engine, same data, same interface, with `demo/local-net.js` instead of sockets. Use it to test content on your phone, or to show somebody. **It contains the solution in plain text**, so do not send it to a friend you want to surprise.

## 8. Adding things
| You want | Do this |
|---|---|
| A new place, person, clue, conversation, film | Data only |
| A new `op` | Add to `EFFECT_OPS`, implement in `effects.js`, teach `validate-data.js`, test it |
| A new event | Add to `EV`, validate it in `shared/validate.js`, add a handler, test it |
| Something new on screen | Add it to `view.js`, then draw it. Ask first: is this a secret? |

## 9. Before you call it done
What happens if the player who did this drops out halfway? If the server restarts? If only one person is playing? If two people do it at once? Could it leave the party stuck? The monkey test in `tests/act1.test.js` asks the last one for you.
