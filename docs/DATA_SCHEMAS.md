# DATA_SCHEMAS: writing the game

The whole story is in `data/`. `npm run check` catches misspelled ids, dead-end conversations, unreachable spots, flags nobody sets and clues nobody can learn. Best way to learn this: open the Act 1 file next to each heading.

## Conditions (`if`, `fresh`, `done`)
| Key | True when |
|---|---|
| `flag` | the party flag is set. `offer_<townie>_taken` and `offer_<townie>_refused` can be asked too; the engine works them out, so never set them. Refused includes confessed |
| `clue` | this townie knows it, or it is pinned |
| `pinned` / `deduced` | it is on the board / it has been worked out |
| `hasItem` / `partyHasItem` | in this townie's pockets / anyone's |
| `townie` | this is that townie |
| `here` | that townie is in the same place |
| `held` | **another** townie is holding that hold |
| `actAtLeast` | act number |
| `all`, `any`, `not` | combine them |

## Effects (`effects`, `onEnter`, `onComplete`)
| Op | Fields | Note |
|---|---|---|
| `clue` | `clue`, `to?` | default: whoever triggered it, whispered. `"to": "here"` tells everyone present |
| `pin` | `clue` | straight onto the board |
| `flag` / `unflag` | `flag`, `value?` | |
| `giveItem` / `takeItem` | `item` | an item exists once; giving it twice does nothing |
| `setState` | `target`, `state` | for art that changes |
| `startTalk` / `startScript` / `startVote` | `talk` / `script` / `vote` | |
| `startRiver` | | puts everybody on the *Dolores Ann*, at the first stretch of `river.json` |
| `advanceAct` | `act` | |
| `hold` | `hold` | lasts until this townie moves |
| `say` | `text`, `who?` | out loud |
| `cue` | `key` | a sound from `synth.js`, or `board` to open the corkboard |

## Lines
A line is a string, or `{ "default": "...", "remy": "...", "maisie": "..." }`. Give the important ones four voices.

## `locations/<id>.json`
`id`, `name`, `size`, `backdrop`, `mood` (`day`, `dusk`, `night`, `inside`), `walk { cell, polys, blockers }`, `scale { yFar, yNear, far, near }`, `spawns`, `exits`, `hotspots`, `npcs`, `props?`, `triggers?`, `gathers?`.
- **`gathers: { if, locked }`**: while `if` is true, every townie is moved here, the absent ones too, and nobody can travel away. `locked` is what they are told if they try. Only one place may gather at a time. See `courthouse_steps.json`.
- **Exit:** `id`, `label`, `rect`, `to`, `spawn` (a spawn name in the *other* place), `if?`, `locked?` (what to say when it is).
- **Hotspot / NPC:** `id`, `name`, `rect` or `pos` + `sprite`, `approach` (where to stand), `if?`, `fresh?` (shows a "!"), and rule lists `look`, `use`, `talk`, `take`, plus `items: { itemId: [rules] }`.
- **Rule list:** the first rule whose `if` passes wins. End with one that has no `if`. A rule is `{ if?, say?, who?, effects? }`.
- **Trigger:** `{ id, if?, effects }`, once, on arriving.
- **A hold puzzle** is two hotspots: one with `{ "op": "hold", "hold": "x" }`, one with `"if": { "held": "x" }`.

## `clues.json`
`{ id: { title, text, taps?, act } }`. **Write what was seen, not what it means.** Title under 28 characters. `taps` names a rhythm in `game.json` and adds a Listen button; two such notes picked on the board are shown on one time line. `later: "E2.9"` marks a note that a later card will hand out. The checker makes you take it off once somebody can learn it.

## `deductions.json`
`{ id: { links: [a, b], title, text, effects?, needed?, act } }`. Links two clues, or a clue and an earlier deduction. When any two of several notes prove the same thing, write `linksAny: [a, b, c, ...]` instead of `links`: one card, whichever two they tie. Keep its text true for every pair. `needed` marks the ones the story cannot go on without. Aim for one needed link per two optional ones.

## `talks/<id>.json`
`start`, `starts?: [{ if, node }]` (first match wins), `only?` (a townie; the rest see `outside`), `while?` (a condition: the conversation closes by itself, for everybody, once it stops being true), `nodes`.
- **Conversation node:** `speaker`, `name`, `text`, `mood?` (`calm`, `hard`, `sad`; Maisie also has `happy`, `surprised`, `skeptical`, `worried`, `smug`, `laughing`, `scared`, `thinking`, `eyes_closed`, `wink`, `tired`, `disgusted`, `determined`), `reads?`, `onEnter?`, `choices`, `present?`, `wrong?`, `mustFinish?`, `outside?`, `asks?`.
- **`asks: "<townie>"`**: the floor goes to whoever is playing that townie, and nobody else can take it for 45 seconds. If nobody plays them, or they drop out, anybody can go on. So the node needs a choice with `"if": { "not": { "townie": "<townie>" } }`, and the validator checks. It does not hold for a townie tagging along. See `letters.json`.
- **Read:** `reads: { remy: { text, clue?, item? } }`. One or two per line, never four. A read is what that person would notice.
- **Choice:** `label`, `next` (`null` ends it), `if?`, `once?`, `effects?`. At least one must always be there.
- **Present:** `[{ id, next, effects? }]`: a clue, a deduction or an item.
- **Testimony node:** `statements` instead of `text`, plus `title`, `patience`, `onFail`, `wrong`. A statement is `{ id, text, mood?, reads?, press { text, effects? }, present? }`. Good testimony: four statements, one lie or mistake, one that is only sad.

## `scripts/<id>.json`
`audience?` (`townie:<id>`), `beats: [{ cmds, onComplete?, keep? }]`. Commands: `card { art, ms }`, `caption { text }`, `say { name, text }`, `taps { pattern }`, `letter { text }`, `sfx { key }`, `wait { ms }`, `shake`. `byFlag` + `options` picks text by a flag's value. Text may be per townie.

## `river.json`
`stretches`, `grades`, `onComplete` (effects, once the last stretch is behind them).
- **Stretch:** `id`, and what each station gets. The wheel gets nothing.
  - `bow: { text, question, answer }`. `answer` is a whole number and is never sent to anybody. **Even is port, odd is starboard.** There is no field for the clear side, so the two cannot disagree.
  - `light: { port: { text, snag? }, starboard: { text, snag? } }`. She sees only the side she points at, for as long as she points at it.
  - `radio: { call, reply, speed? }`. `call` is what Trey hears first, `reply` comes after he hails. `speed` is `slow` or `full`, if somebody out there needs it, and the `reply` has to say so in words.
  - `lines: { clean, side, speed, drift }`: what happened, read by everybody afterwards.
  - `changes?: [{ if, bow?, light?, radio?, lines?, most? }]`: what is different for a party that did something earlier. Every one whose `if` holds is laid over the stretch, in order, and each part it names is replaced whole. `most` is the most paint one mistake can cost there. It is never 0, or one station would be enough. A `clue` in an `if` counts whoever is carrying it. The checker tries every mixture.
- **The right speed:** the radio's, if it gives one. If not, slow when there is a `snag` on the clear side, and full when there is not. Then exactly one side needs a `snag`, or the light would settle it alone.
- **What it costs:** wrong side 2, wrong speed 1, nobody steering for 45 seconds 2. Paint starts at ten and stops at nothing.
- **`grades`:** `[{ id, atLeast }]`, from the most paint down to 0. The one they end on becomes the value of the flag `river_paint`, so a film can use `byFlag`: see `river_end.json`. `river_last` is how the last stretch went (`clean`, `side`, `speed`, `drift`, or `helped_` and one of those, if a change replaced its `lines`). The panel closes before anybody can read that line, so `river_end.json` repeats it, word for word.

## `votes.json`, `objectives.json`, `items.json`, `townies.json`, `game.json`
- **Vote:** `question`, `note`, `tieBreaker`, `options [{ id, label, sub, effects }]`, `effects`. Sets the flags `<vote>_<option>` and `<vote>_done` (value: the option).
- **Objectives** are a list. Players see the first whose `done` is not met. Each needs a plain `hint`.
- **Item:** `name`, `desc`, `icon`, `slots?`, `combine? [{ with, gives, townie?, say, refuse }]`.
- **game.json** also holds rhythms (`taps`), fallback lines (`defaults`), NPC looks (`sprites`) and `ending`: a list of `{ if, title, text }`. The first one whose `if` passes is the only one browsers are sent. The last has no `if`.
