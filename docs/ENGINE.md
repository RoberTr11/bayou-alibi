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
| `game/river.js` | the river: four stations, paint, the current. What each station may see |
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
  river: null | { stretch, paint, throttle, light, hailed, until, log[], who },
  vote, cutscene, queue[], hints{} }
```
- **Players are seats. Townies are bodies.** A player holds one townie. Pockets, notes and position belong to the townie.
- `token` is a password. It never leaves the server except to its owner. Everyone else sees `pid`.
- `follow` is a `pid`, or `"stay"`. `hold` is set by the `hold` effect and dropped the moment that townie moves.

## 4. Walking
Up and down the picture is slower than across it (`DEPTH` in `shared/geometry.js`). The server plans the path, stores `{ path, speed, t0 }` and sets one timer for arrival. Browsers animate from the same three values and the server clock. Nothing is sent while walking. An `intent` (use this, leave by that) runs on arrival and checks its conditions again.

## 5. Films
A film is a list of beats. The engine sends one beat, browsers play it and answer `script:done`. The next beat starts when everyone still connected has answered, or after 45 seconds. More than half can skip. A beat marked `keep` (a private letter) cannot be skipped for others. `audience: "townie:delphine"` plays only for whoever holds her.

### The river
`startRiver` sets `party.river`. Stations belong to townies: Remy the wheel, Delphine the bow, Maisie the searchlight, Trey the radio. To change station, take the townie. `riverView` is the only thing that decides what a station sees; `tests/river.test.js` changes the answer behind each station's back and checks that its view stays the same.

A stretch can have `changes`, laid over it by `laid` for a party that earned them. `here` works that out fresh each time, so nothing about it is saved.

`until` is when the current takes over. `settleRiver` runs in every flush and starts the wait whenever `until` is empty. It is emptied by a new stretch, a change of station, a film, a restart, and the last player leaving, so nobody comes back to a boat that went without them. While the river is on, everything but the river, chat and swapping is refused.

## 6. Reconnects, saves, restarts
- A dropped player keeps their seat. Their townie follows the host and anyone may swap into it.
- `rejoin` needs the token from `sessionStorage`. Lost it? Join again with the same name.
- The host gets a `snapshot` at most every five seconds and keeps it in `localStorage`. Restoring rebuilds the party under the same code. Other browsers retry every four seconds by themselves.
- **After a deploy, everybody reloads.** An open page is still the old page. It compares `server:hello` with its own `PROTOCOL_VERSION`, and a banner asks for a reload if they differ. A reload keeps the seat.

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

## 10. Traps
Things that have cost a session time. Add to this list when one costs you some; leave out anything `npm run check` already catches.
- **The map skips exits.** Anybody may travel to a visited place, whatever its exit's `if` says. Put the real condition on the thing itself, not only on the door.
- **One place, one conversation.** While one is open, everyone there sees it and cannot click the world.
- **A hold outlives its conversation.** It lasts until that townie moves. Choices re-check `held` live: see `last` in `data/talks/safe.json`.
- **A choice's `if` is checked against whoever holds the floor**, so `{ "townie": "delphine" }` shows a line only while she is speaking.
- **`say` is heard by everyone there,** unless its rule also has a `clue` with no `to`. The repeat look usually has no `clue`, so keep secrets out of it.
- **A read's `clue` goes only to that townie,** whoever is asking. A player also sees the reads of townies tagging along.
- **An NPC who moves** should move on a flag set by the last choice of a conversation, or they vanish mid-line. See `works_here` in `data/talks/odalie.json`.
- **An open conversation outlives the person.** Hiding an NPC does not end a talk somebody already has open with them. If time can move on under it, give the talk a `while` that matches the NPC's `if`: see `data/talks/sheriff_tailgate.json`.
- **A new place** needs a painting function named after its id. `scenesTown.js` and `scenesDark.js` are at the 250-line limit, and `scenesBoat.js` nearly is; `scenesFree.js` has about ten lines left. A new scenes file must be added to `PAINT` in `public/js/world/scene.js` and in `tests/boat.test.js`.
- **A new person** needs a `sprites` row in `data/game.json`. Hair `#6b6a68` also paints beard stubble on the portrait: it is Sarge's.
- **Choice labels are public.** Everyone in the conversation sees them, so a choice whose `if` is a `clue` tells the room what one townie knows. Use `deduced` there, or `present`.
- **`present` has no `if`.** If showing something moves the story on, every node that takes it will take it again afterwards. Give the later conversation its own nodes without it: see `plates_after` in `data/talks/hattie.json`.
- **A hold does not count for its own townie.** `held` looks at everybody except whoever has the floor, so a choice that needs one should name its speaker too: see `Now!` in `data/talks/last_frame.json`.
- **Do not test that the next goal is `end`.** The next card puts one in between. Test that yours is done.
- **A testimony's `present` cannot wait for a flag either.** When one answer opens the next, use two testimony nodes and give the way back two choices with the same label and opposite `if`s: see `story` and `rest` in `data/talks/route_book.json`.
- **An unfinished objective blocks every later one.** Things a party can skip, like meeting Sarge, need an `if` that expires. Act 1's all stop at Act 2, and Friday's at `saturday`.
- **Friday's secrets are checked by word, flag names too.** `tests/act3.test.js` reads all of `objectives.json`, so a goal cannot ask about a flag with "garnet" or "loupe" in its name.
- **Name the date only when it cannot be wrong.** After `jury_signed` it is Thursday night, and every place is still open. `byFlag` with `"true"` picks a caption by a plain flag: see `back_room.json`.
- **A Friday line must not hide Wednesday's work.** All of Act 2 can still be done in Act 3, and the first match in `starts` wins. So a Friday node repeats every choice that leads to something unfound (see `doc.json`), or waits for the flag that says it was found (see `dale.json`). One-shot scenes like `door` in `odalie_back.json` stay above it.
- **A gray `fade` comes out green.** The game snaps every painting to 32 colors, and halfway between two grays the nearest one is a green. Paint stone with a flat `box`, and look at a film card in the game, not only on a canvas.
- **Some places gather everybody.** While a place's `gathers` is true, `flush` moves all four townies there and travel is refused. If two are ever true at once the first file wins, so the next place must end the last one's `if`. An exit out of it needs its own `if`: only the map is refused.
- **Saturday closes Friday.** Once `saturday` is set nobody can get back to finish anything, and `won_silver` and `won_gold` are decided at the end of the trial. A test that walks around town must stop at `{ until: 'order' }`.
- **The verdict is settled at the trial, not at the end.** Back at the Drive-In, somebody who kept quiet can still own up at the board. Never work a result out again from the Offers after `trial_done`.
- **A film sets flags in `onComplete`,** which runs for skipped beats too. Set a result in an early beat and the flag that moves the story on in the last one: see `he_walks.json`.
- **Fog has to be flat too.** A `glow` between two light grays comes out green, like a `fade` does. See `bank` in `cardsRiver.js`.
- **The river panel shuts on the last stretch.** Its line in the log is never seen. Anything the players must read there goes in the film after it.
- **Browsers are told a film's id.** `beat` sends `scriptId`, and a hidden result in the name is a leak. See `bank_wades.json`.
- **A silence belongs inside its `keep` beat.** Put the `wait` after the line, in the same beat. In a beat of its own, a majority can skip it. See `pruitt_tells.json`.
- **A person who sits down needs a prop, not a pose.** Swap the NPC for a hotspot with a painted prop, under another id, and set the flag in the choice, so a restart reopens the right half of the talk. See `pruitt_sitting` in `freedmens_bar.json`.
- **A film can start twice.** A walk that ends while a film is playing still acts, and a second `startScript` waits its turn. Set a flag in the same effects as the `startScript`, and have the rule ask that it is not set. See `cart_key` in `founders_dusk.json`, and `the_sand` in `dolores_ann.json`. The late one can also open a conversation while the film is on, so the choice that starts it must check that it has not happened: see "We came about Josie." in `sheriff.json`.
- **Skipping is not hearing.** `skipFilms` in tests jumps over beats, and they are never sent. To check what players are told, let the clock run: `g.advance(30 * 60000)`.
- **`byFlag` reads only stored flags.** `offer_<townie>_taken` and the like are worked out for `if`s and are not in `party.flags`. Copy one to a flag first: see `sealed.json`.
- **Blue into coral goes gray.** Use `sunset` in `scenesFree.js`, which puts a seam between them. A sky must also reach the ground: a gap in a card shows up as a black band.
- **A timer does not survive a restart.** Keep the deadline in `party`, empty it in `hydrate`, and start it again from `flush`. See `until` in `game/river.js`.
- **An open page outlives a deploy.** It does not know new places, and it crashes when the party walks into one. If a deploy adds a place, a panel or an event, raise `PROTOCOL_VERSION`, or the page will not know to ask for a reload. Pages from before December 29, 2026 never ask.
- **Three notes are told only in Act 1**: `rope_burn` and `pedestal_call` (Remy and Trey, each only if standing there when Tolliver arrives in the Square) and `chisel_man` (Sarge). A party can start Act 2 without them, and then `monday_salve`, `pruitt_hunting` or `same_dust` can never be made. They are `ACT1_ONLY` in `tests/helpers/act2.js`. Never hang anything `needed` on them, and do not add to that list to turn a test green. `limp_tape` used to be a fourth: `reviewing_stand` in the Square is its second chance.
