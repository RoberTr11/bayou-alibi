# SPEC: Bayou Alibi

One to four players, online co-op point-and-click mystery, Louisiana, July 1991. Act 1 is built and playable. Story: `docs/GAME_DESIGN.md`. How the code works: `docs/ENGINE.md`. How to write content: `docs/DATA_SCHEMAS.md`.

## Pillars
1. **Your friends know something you don't.** Private notes, private reads, private offers. The interface is people talking.
2. **Players make the leap.** Notes are observations. Conclusions only happen on the corkboard.
3. **Nobody waits, nobody watches.** Anyone can press or present. No cooldowns. No idle seats.
4. **It cannot break.** No dead ends, no lost items, no absent friend holding things up. Proved by a test that clicks at random and then finishes the act.
5. **Phones first.** Tap to walk, 44 px targets, readable text, works with sound off.
6. **Funny, with a heart.** The town is prejudiced. The game is wiser than the town.

## Stack (pinned)
Node 20+, ESM everywhere, no TypeScript, no bundler for the online game. Express 4, Socket.io 4, **Phaser 3.90.0 exactly** (Phaser 4 is a different engine). `esbuild` is a dev tool, used only by `npm run demo`.

## Shape
```
game/      the rules. Pure: no sockets, clock, files or DOM. Runs on the server AND in the solo demo page.
shared/    used by rules and browser alike: protocol, validation, conditions, pathfinding
server/    sockets, party registry, loading data, logging
public/    the browser: Phaser world, DOM panels, placeholder art, sound
data/      the entire story. JSON. Most of the work from here on is in this folder.
demo/      solo, single-file build of the same game
```
**State goes one way.** A browser sends an intent. The engine changes the party and sends every player a fresh, complete, filtered **view**. There are no partial updates, so there is nothing to get out of sync, and a reconnect is just another view.

## Numbers
640x360 authored picture (a tall phone sees a narrower slice, never a smaller one). Every `.js` file under 250 lines. Heartbeat 60 s / 25 s. Walk speed 170 px/s. 8 pocket slots.

## Hosting
Render free web service. It sleeps after about 15 idle minutes, wakes in about a minute, and forgets everything when it does. So parties live in memory, the host's browser keeps the save, and "Restore your save" rebuilds the party with the same code while everyone else's browser keeps knocking until it is back.

## Changed in version 0.2 (and why)
| Was | Now | Why |
|---|---|---|
| 26 cards of plumbing before anything was playable | Engine built, Act 1 playable | You cannot tell if a plan is fun |
| 40 event types with partial updates | One `view` event, ten small moments | Fewer ways to desync; far easier for small models |
| Facts shared instantly, written as conclusions | Private notes, written as observations, linked by players | Gives four people a reason to talk |
| Lead player talks, others suggest | Private reads; anyone presses or presents | Nobody watches |
| Eight-second co-op windows | Holds | Tension without reflexes; works with any number of players |
| "On call" townies, double timers for small parties | Swap into any free townie | One rule instead of five |
| No joining after the start | Join any time | It is a five-hour game with friends |
| An absent player's pockets left with them | Anyone can pick up their townie | That was a dead end waiting to happen |
| Every player's secret token sent to every browser | Public ids only | Anyone could have hijacked anyone |
| Four lying witnesses | Four honest ones | See `docs/GAME_DESIGN.md` section 4 |
