# Bayou Alibi

A one to four player online co-op point-and-click mystery. Louisiana, July 1991. **Act 1 is playable.**

```
npm install
npm run check     # rules, data, art list and every test
npm start         # http://localhost:3000
npm run demo      # dist/solo-demo.html: the solo game in one file, for your phone
npm run manual    # rebuilds docs/MANUAL.html from the game's own code
```

**Next:** play it, then `docs/BUILD_GUIDE.md`, then `docs/tasks/INDEX.md`.

## For you
| File | What it is |
|---|---|
| `docs/BUILD_GUIDE.md` | Setup, which tool for what, the daily loop, putting it online |
| `docs/MANUAL.html` | The animated manual. Open it in a browser. Spoilers sit behind a button |
| `docs/tasks/INDEX.md` | The cards. `docs/tasks/_TEMPLATE.md` is for writing more |
| `docs/MILESTONES.md` | The three episodes |
| `KILO_START_PROMPT.md` | Prompts to paste into Kilo and Claude |
| `docs/ART_PIPELINE.md` | ComfyUI to game |

## The story (spoilers)
| File | What it is |
|---|---|
| `docs/GAME_DESIGN.md` | The case, the cast, the co-op design, Acts 1 to 3 |
| `docs/ENDGAME.md` | Josie, the trial, the river, the endings, every loose end |
| `docs/PERIOD_BIBLE.md` | 1991, Louisiana, what existed and what did not |

## For whoever writes code or data
| File | What it is |
|---|---|
| `AGENTS.md` | Read first |
| `.kilocode/rules/01-architecture.md`, `.kilocode/rules/02-contracts.md` | Always loaded by Kilo |
| `.kilocode/rules-architect/planning-style.md`, `.kilocode/rules-code/execution-style.md`, `.kilocode/rules-debug/debug-style.md` | Per mode |
| `SPEC.md` | What we are building, and what changed in 0.2 |
| `docs/ENGINE.md` | How it works inside |
| `docs/DATA_SCHEMAS.md` | How to write places, people, clues and films |
| `docs/TESTING.md` | What the tests prove, and how to add one |

## The game
| Folder | What it is |
|---|---|
| `data/` | The story, as data. `locations/`, `talks/`, `scripts/`, `clues.json`, `deductions.json`, `votes.json`, `objectives.json`, `items.json`, `townies.json`, `game.json`, `assets.json` |
| `game/` | The rules |
| `shared/` | Used by rules and browser: events, validation, conditions, pathfinding |
| `server.js`, `server/` | Sockets, parties, loading, logging |
| `public/` | The browser: `js/world/`, `js/ui/`, `js/art/` (drawn placeholders), `js/audio/`, `js/net/`, `css/` |
| `demo/`, `manual/` | Sources of the solo demo and the manual |
| `scripts/`, `tools/art/` | Checkers and builders; palette, quantizer, atlas packer, art report |
| `tests/` | `helpers/act1.js` is a full walkthrough of Act 1 as code |
| `package.json`, `package-lock.json`, `render.yaml`, `.gitignore` | Project setup |
