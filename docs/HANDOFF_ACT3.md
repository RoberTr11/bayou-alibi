# Handoff: Act 2 gap work, for whoever is planning Act 3

Written December 29, 2026. A separate session is closing four gaps between the design and Act 2. Two are built, two are not. This says what changed and which `docs/tasks/E3.*` drafts it affects. That session has not edited those drafts, `INDEX.md` or `MILESTONES.md`.

**Nothing below is committed.** It is all in the working tree of `C:\dev\bayou-alibi`, on `main`, on top of `4d8a727`. A fresh clone or worktree will not have it.

| Item | State |
|---|---|
| 1. The sheriff at the Drive-In on Wednesday evening | Built, checks pass |
| 2. His lines after the back room | Built, checks pass, waiting for Robert's OK |
| 3. What the Offers cost | **Not started.** Needs a plan Robert approves first |
| 4. `GAME_DESIGN.md` section 11 still says "to write" for playable Act 2 places | Not started |

## Change these drafts

1. **E3.8 is out of date.** It says the tailgate scene "was never built. Do not refer back to it." It is built: `data/talks/sheriff_tailgate.json`. Friday may refer to it, but only behind the flag `tailgate_sat`, because the scene is optional.
2. **E3.1, the sheriff's Friday line.** The card says to put Act 3 entries above the `actAtLeast` 2 ones. In `data/talks/sheriff.json` that is no longer high enough. Two entries now sit above it, `back_room_interrupted` and `back_room_done`. Act 3 entries must be first in the list, or most parties will hear Thursday's line on Friday.
3. **E3.1 and item 3 want the same thing.** E3.1 adds read-only `offer_<townie>_taken` flags to `condContext`. Item 3 also needs data to see `party.offers`, including who refused. Build it once. See "For Robert" below.

## The sheriff now

**Where he is.** He is on row nine while `back_room_done` is set and `jury_signed` is not. Otherwise he is at his desk. A party that never opened the back room door before signing never sees the scene.

- In a real game `jury_signed` is always set by Act 3, so he is at the jail on Friday, and `sheriff_phone` works there for E3.6.
- A debug jump or test that sets `act: 3` and `back_room_done` must also set `jury_signed`. Without it he is still at the Drive-In.
- While he is out, the jail shows `desk_chair`, and the payphone gives no hold.

**What he has already said on the tailgate.** E3.8 should build on this and not repeat it:

- "Somebody talked to her. Somebody took her." This is close to Route Book statement 1.
- Asked whether he saw her go: "I didn't have to see it." He was out on the Plant road with a wreck that night. He knocked on every door and says only that nobody saw her go.
- Josie did his taxes at fifteen and found him forty dollars. She said the row nine speaker was trying to remember the song.
- He takes every July 17 off. This year he went in.
- About the case: "Somebody did it. You understand me? Somebody always did it."

**What is still unsaid.** He does not mention the form, that she asked him for anything, or "She'd have come to me." A test in `tests/tailgate.test.js` guards this for his Act 2 lines. Statement 3 is still fresh.

**After the back room.** He never says outright what he did.

| | `back_room_interrupted` | Not interrupted |
|---|---|---|
| Tailgate | Left standing with his hand up. "So I put it down." | He bandaged Gideon himself. "He said thank you." |
| Desk | The back room key is on a nail where anybody can see it | Gideon gave him back his coffee |

**What `tailgate_sat` proves.** It is set when he first talks about Josie, so the party has heard "thirteen years tonight" and the speaker line. It does not prove they heard about the taxes, the wreck or the wallet.

## New in the engine

- **`while` on a talk.** An optional condition. The conversation closes for everybody once it stops being true. Use it when an NPC can leave while somebody is talking to them. It is in `docs/DATA_SCHEMAS.md` and in the traps in `docs/ENGINE.md` section 10.
- `tidyTalks` now takes `(g, party)`.
- There is no new event, op or condition key. Old saves load.

## Room to work

The limit is under 250 lines per `.js` file.

- `tests/helpers/act2.js` is at 249. E3.1 has to change it without adding a line, or split it.
- `scenesDark.js` is at 249 and `scenesTown.js` at 245. Paint new props in `public/js/art/scenesProps.js`.
- A test in `tests/carnival.test.js` needs every Drive-In prop to be exported by `scenesDark.js`. Add the name to the existing `export { tailgate_truck }` line there, which costs no lines. This matters if E3.2 adds a prop for Claire or the projector.
- **The Act 2 random-click test** only signs the agenda by itself when it is dropped close to that moment, so new content can shift it. It now adds runs until every required scene has come up. No run or assertion was removed. E3.14 may want the same pattern.

## Noticed, not fixed

- `ENDGAME.md` section 3 says the back room plays longer if nobody interrupts. The film is the same both ways, two thuds included. The sheriff's lines were written to fit the film as it is.
- Before signing, Wendell says "The rest of town will keep." The tailgate scene is the one thing that does not.
- `manual/main.js` picks jail hotspots by position. Its second one is now the desk radio, not the evidence tray, so rebuilding the manual would show a wrong line. This was already so before this work.

## For Robert

1. Is item 2 OK?
2. Who adds the offer flags, item 3 or E3.1? Suggestion: item 3, since it comes first, using the names E3.1 already chose. E3.1 then only uses them.

## Checks

At the end of item 2, all 231 tests passed, along with the rules, data and asset checks. The parts of `npm run check` were run side by side, not as the single command.

Facts invented along the way are in `docs/FACTS.md`, under the sheriff.
