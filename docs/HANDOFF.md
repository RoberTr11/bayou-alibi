# HANDOFF: one card, one session

Robert runs each card in a new session, to keep it short and focused. This page is what the last session knew that the repo does not say elsewhere. Keep it under two pages. **Replace old news; do not pile it up.**

## Where things stand
Updated December 29, 2026, after E3.15.

- **Acts 1 and 2** are finished, cleaned up, and stay open all through Friday.
- **E3.1 is built.** The second ballot leads to Friday's paper, a short film, then act 3. Old Episode 2 saves get in through the Square or the Drive-In.
- **E3.2 is built.** Claire, the quiz tape, and Percy watching it. Everything it settled is in `docs/FACTS.md`, "Friday".
- **E3.3 is built.** The rehearsal, the bees, and the photograph.
- **E3.4 is built.** The inscription, and the page behind it. The eight names are in `docs/FACTS.md`, "Friday".
- **E3.5 is built.** Free Hope, Rev. Hattie Moss, and the register.
- **E3.6 is built.** The loupe, the red bead up close, and the bank window.
- **E3.7 is built.** The Mayor under the oak, and the box marked BUNTING.
- **E3.8 is built.** The form, the route book, the sheriff's testimony, and the call to Tulsa.
- **E3.9 is built.** The order of exercises, the trial, the letters, and Tolliver walking away. It ends on the courthouse steps, with everybody there.
- **E3.10 is built,** with Robert's yes. Protocol version 3: `river:do`, `startRiver`, `view.river`.
- **E3.11 is built.** Captain Fontaine, five stretches, and the help they earned (`changes` in `river.json`, with Robert's yes). It ends on the deck of the *Dolores Ann*.
- **E3.12 is built.** Freedmen's Bar, "Took a week", and three arrests. It ends on the sand, with Tolliver in the back of the cruiser.
- **E3.13 is built.** The parade, the reading, Percy's goodbye, the epilogue and the end. The story now finishes, at the Drive-In, with `episode_over`. Where each loose end is closed is in `docs/ENDGAME.md` section 8.
- **E3.14 is built.** The walkthrough and the monkey for Act 3, and three acts in one go. It fixed four bugs: the jury film in Act 2 could play twice, two people could step off the tug twice, the sheriff could ring Tulsa twice, and a goal left undone on Friday stayed on the screen all through Saturday.
- **E3.15 is half built,** and the rest needs people. The game is **not released**. The checklist and what is left are in `docs/MILESTONES.md`.
- **Old saves are safe.** 410 saves made with the code on `origin/main` (`4d8a727`, the end of Act 2) were restored here, and all reached the last card. Six are kept in `tests/fixtures/episode2/`.
- **After any deploy, everybody reloads the page.** Pages opened before this one do not know to ask for it: see `docs/ENGINE.md` section 6.
- **No sensitivity read.** Robert decided against it on December 29, 2026.
- **Next: Robert.** Push, deploy, then the three groups in `docs/PLAYTEST.md`. No card comes after this one; the next work is what the players' notes say.
- **Assumed, and Robert has not objected:** the rows marked **(proposed)** in `INDEX.md`, "Act 3, settled for every card".

**Open question, not blocking.** A party that puts Tolliver off until Friday can still accept Delphine's train ticket, which is dated Thursday.

## Read only this
1. `AGENTS.md`, and the two rules files it names.
2. This page.
3. Your card, and only the sections it names. Search the long design docs by heading; do not read them through.
4. `docs/tasks/INDEX.md`, "Act 3, settled for every card".
5. `docs/ENGINE.md` section 10, Traps.
6. `docs/FACTS.md`: search it for the people and places in your card.

## What Act 3 already gives you
- **Walkthrough:** add your step to `STEPS` in `tests/helpers/act3.js`. Tests for E3.1 are in `tests/act3.test.js` and for E3.2 in `tests/claire.test.js`, and for E3.3 in `tests/makehimrun.test.js`, and for E3.4 in `tests/apostrophe.test.js`, and for E3.5 in `tests/freehope.test.js`, and for E3.6 in `tests/loupe.test.js`, and for E3.7 in `tests/mayor.test.js`, and for E3.8 in `tests/routebook.test.js`, and for E3.9 in `tests/trial.test.js` and `tests/trialEnd.test.js`, and for E3.10 in `tests/river.test.js`, and for E3.11 in `tests/lastcall.test.js`, and for E3.12 in `tests/freedmensbar.test.js`, and for E3.13 in `tests/dusk.test.js`; start your own test file. What a step must leave behind goes in `LEAVES`. The rest of E3.14 is in the `act3*.test.js` files: see `docs/TESTING.md`.
- **Goals:** `data/objectives.json`. Friday's go after `window` and before `order`; Saturday's go after `trial`. `river` is done at the far end of it, `bar` once he is arrested, then `dusk`, `parade`, `reading`, `shoebox`, and `home`, which is never done. `window` is done once anybody looks in the bank window. The Mayor and the Route Book have no goal, because they are optional; the hint on `end` points to both. `monument` is done once anybody reads the inscription. `claire`, `rehearsal` and `free_hope` are done as soon as somebody walks in and sees them. An unfinished goal blocks every later one, so give it an `if` that expires, or a `done` nobody can miss.
- **Conversations:** Friday nodes are named `friday` or `fri_<headline>`. If you put an entry above one, keep every choice that leads to something unfound.
- **Flags to read:** `act2_walker_<tolliver|pruitt|boo|wendell>` (what the paper printed), `friday_heard`, `quiz_shown` (the tape), `percy_home` (he is back in the cemetery), `tolliver_ran` (he and Pruitt have left the Square), `mark_seen` (Maisie knows which apostrophe), `page_found` (Remy has got it out), `register_open` (Rev. Hattie has shown them the register), `stone_seen` (somebody has had the loupe on the red bead), `mayor_told` (the Mayor has opened the box), `book_given` (Zelda has shown them the route book), `josie_book` (the sheriff has heard the line from it) or `josie_called` (he has talked to her), never both, `offer_<townie>_taken`, `offer_<townie>_refused`. Never say aloud who accepted.
- **Saturday's flags:** `order_read`, `saturday` (Friday is over), `trial_begun`, `said_boat`, `said_pier`, `letters_done`, `said_why`, `said_behind` (how far the trial has got), `trial_done` (he has walked), `won_silver`, `won_gold`. Never show the last two to players.
- **The river's flags:** `aboard` (everybody is on the tug), `river_run` (they are down it), `river_paint` and `river_last` (how it went).
- **The bar's flags:** `stepping_off` (the film onto the sand has started), `on_bar` (they have stepped off the tug), `pruitt_sat`, `week_said`, `arrested`. Name a film for what happens in it: browsers are sent its id, so one called after the result would give it away.
- **Dusk's flags** are listed in order in `docs/FACTS.md`, "Dusk". `josie_end`, `card_end`, `land_end`, `roof_end`, `desk_end`, `lot_end` and `ticket_end` only pick captions.
- **Everybody on Saturday is in one place.** A location can say `gathers`, and a conversation can say who it `asks`: see `docs/DATA_SCHEMAS.md`.
- **`episode_over`** is the end in act 3, and in act 2 it is an old save that still has to open.
- **Debug jump:** the presets "Act 3 Open (Pruitt)", "Claire and the VHS (Percy told)", "Make Him Run (hive and lure in place)", "The wrong apostrophe (Tolliver at the stand)", "Free Hope (the page still in the monument)", "The eye the sun likes better (Odalie in back)", "The Mayor's headache (under the old oak)" "The Route Book (the sheriff at his desk)", "The trial (nothing found on Friday)", "The trial (the picture, the page and the register)" and "The river (no help)" and "The river (Percy told, the 10-33, the call to Tulsa)", and three called "Freedmen's Bar" and three called "Dusk", one for each result. A jump is refused while a film is playing, the opening one included. It skips the Offers, so refuse his meetings first (`offer:choose`). Your own jump needs `jury_signed` and `jury_lost`, or it is still Thursday in places.
- **Anybody new in the Square** must be gone while `hive_set` and `lure_set` are both on and `tolliver_ran` is not. The film says nobody else saw him run. See `mayor` in `town_square.json`.
- **Painting:** props go in `scenesProps.js`, and must also be added to the `export` line in `scenesDark.js`. New places go in `scenesFree.js`, which is nearly full too and needs no export line. Film cards go in `cards.js`, or in a file of their own like `cardsRun.js`, `cardsTrial.js`, `cardsRiver.js`, `cardsBar.js` or `cardsDusk.js`. Paint the whole card, or moving parts smear.

## The check
`npm run check` is the rule. It takes about 55 seconds. This Git Bash version runs the three quick checks next to the tests, and saves a few of them:

```bash
L=$(mktemp -d)
run() { n=$1; shift; "$@" >"$L/$n" 2>&1; echo "$n exit $?"; }
run rules node scripts/verify-rules.js & run data node scripts/validate-data.js & run art node tools/art/asset-report.js --strict &
run tests node --test &
wait; echo "logs: $L"
```

Every line must say `exit 0`. While you work, run only your own test file.

## Look at it
Start it with `PORT=3917 node server.js` and open `http://127.0.0.1:3917/?debug=1`. Robert's own saved party is under `localhost`, so use `127.0.0.1`. In the console, `bayou.view` is the state, and `bayou.send('debug:jump', { act: 3, locationId, flags })` moves you. Event names are in `shared/protocol.js`: travel is `travel:to`. Stop the server when you are done.

## Before you stop
1. The full check passes.
2. New facts are in `docs/FACTS.md`, and a trap that cost you time is in `docs/ENGINE.md` section 10.
3. "Where things stand" above, and the Episode 3 row in `docs/MILESTONES.md`, are up to date. Fix any later card your work changed.
4. Report in the format in `.kilocode/rules-code/execution-style.md`. Do not start the next card.

## The prompt
There is no next card yet. After the playtest, write one from the notes (`docs/tasks/_TEMPLATE.md`), put its number in here, and paste this into a new session:

> Read `AGENTS.md`, then `docs/HANDOFF.md`, then build card <ID> and nothing else. Follow "Before you stop" in the handoff. If the full check passes, commit to `main`. Do not push. If the card needs a decision from me, ask before you build that part.
