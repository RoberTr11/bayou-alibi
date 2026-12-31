# Bayou Alibi: handoff to the 4090 PC

Written December 31, 2026, from the brainstorming session on the old PC. It holds what that session worked out that the rest of the repo does not say. **It contains story spoilers**, so don't forward it to playtesters.

- Part 1: set up the new PC
- Part 2: what to paste into Claude first
- Part 3: where the game stands
- Part 4: decisions made, and the one still open
- Part 5: your ideas, as you wrote them
- Part 6: the plan
- Part 7: technical notes for whoever builds it
- Part 8: models, effort and ultracode
- Part 9: sources
- Part 10: the original chat, pasted in by Robert. It is a record, so where it differs from Parts 1 to 9, they are right

---

## Part 1: Set up the new PC

**All the work is on GitHub,** on the `main` branch. This file is there too, so the clone brings it with it.

1. Install Git, and Node.js. The checks have passed on Node 20.20.2 (what Render uses) and Node 26. `docs/BUILD_GUIDE.md` suggests Node 22.
2. In PowerShell, one line at a time:

```powershell
git clone https://github.com/RoberTr11/bayou-alibi C:\dev\bayou-alibi
```
```powershell
cd C:\dev\bayou-alibi
```
```powershell
npm install
```
```powershell
npm run check
```
```powershell
npm start
```

3. Open `http://localhost:3000`. For debug tools, use `http://localhost:3000/?debug=1`.
4. Never run `npm install phaser`. The project is pinned to Phaser 3.90.0, and that command would replace it with version 4.

**What does not come with the clone**

| Thing | What to do |
|---|---|
| Saved parties | They live in the old PC's browser. Expect to start new ones |
| `node_modules/` | `npm install` makes it again |
| `dist/` (the solo demo) | `npm run demo` makes it again |
| `.kilo/` (Kilo's own folder) | Only matters if you still use Kilo |
| Claude's sessions and memory | Sessions stay on the old PC. No project memories were saved. This file replaces both |
| ComfyUI and its models | Install them outside the game folder, for example `C:\ai\ComfyUI`. See `docs/ART_PIPELINE.md` |

**Use one PC at a time.** Push from one before you start on the other.

---

## Part 2: What to paste into Claude first

> Read `AGENTS.md`, then `BAYOU_ALIBI_HANDOFF.md`, then "Where things stand" in `docs/HANDOFF.md`. We are planning, not building a card. Do not write code, change files or commit until I say so. If a doc and `data/` disagree, `data/` is right. I have decided against a sensitivity read, so do not bring it up. Start with the open decision in Part 4.

When you're ready to build, ask for cards first:

> Using Part 6 and Part 7 of `BAYOU_ALIBI_HANDOFF.md`, write the card for <pass> from `docs/tasks/_TEMPLATE.md`. Write only the card. Ask me about any decision it needs.

Then build each card in its own session, with the prompt at the bottom of `docs/HANDOFF.md`.

---

## Part 3: Where the game stands

- All three acts are built and play to the last card. Tests cover one to four players, and they also click at random and then finish the game.
- It is **not released**. No real group has tested it. How to run a test: `docs/PLAYTEST.md`.
- All 197 pictures are drawn in code: 26 backdrops, 25 props, 17 walking sheets, 39 faces, 9 items and 81 film cards.
- All sound is generated in code. There are no sound files.
- The code is pushed. Whether the live Render site has this version was not checked.

**Some docs are out of date**
- `docs/MILESTONES.md` and `docs/HANDOFF.md` still list the push as something to do. It is done.
- `docs/ENDGAME.md` (sections 9 and 10) and `docs/BUILD_GUIDE.md` (section 9) still ask for a sensitivity read. You decided against it.

**Gaps found in the current tools**
- **Too few debug jumps.** There are 24: 2 in Act 1, 4 in Act 2 (all at its opening) and 18 in Act 3.
- **Jumps make unreal states.** They set flags, but not notes, pins or deductions, and they never clear old flags.
- **Two drawer tabs don't work.** Scene is a placeholder. Inspector shows the act and location, but its goals and flags stay empty because the server never sends them.
- **A PNG freezes a film card.** The cards are drawn by code that can move. A PNG replaces that with a still.
- **One picture layer.** The backdrop and props are always behind people, so nobody can walk behind anything.
- **Props have two pictures,** open and shut.
- **Walking has three frames.** There are no idle or talking animations.
- **Lines have no ids,** and one string often mixes two speakers and narration.
- **Combining is thin.** There are 9 items and one recipe (rusty key + penetrating oil). A recipe uses up both items and gives one. It can't set a flag, give a clue or keep an ingredient.

---

## Part 4: Decisions

**Made**
- No sensitivity read (December 29, 2026).
- Robert makes the art on the 4090, plus custom sounds, dialogue audio and animation.
- `data/` beats the docs when they disagree.

**Still open: the art style. Settle this before making any final art.**

Art is currently locked to 640x360 scenes, 72x72 faces and 32 colors.

| Option | Good | Bad |
|---|---|---|
| **A. Painted, higher resolution** | Uses what the 4090 can do. Faces and details read better | Needs an engine change first. Harder to keep consistent and to touch up by hand |
| **B. True pixel art** | Works today. The palette ties everything together. Closest to 1991 | Discards most of the generated detail. Good pixel art often needs hand cleanup |
| **C. Compare both first** | You choose from real pictures | Some test art gets thrown away |

**Recommendation: C, then probably A.** Make the cemetery backdrop and Tolliver's face both ways, and look at them in the game on a computer and a phone. With A, keep the 640x360 *coordinates* and only make the pictures two or three times larger, so no hotspot moves.

**Decide soon, not now**
- Will the game ever cost money or carry ads? It limits which art and voice models you can use.
- Voice: everything, or only the key scenes? Your own recordings, actors or generated voices?
- Should puzzles stay optional? Recommended: yes, at first.

---

## Part 5: Your ideas, as you wrote them

> I'll do the art when I have my 4090. I'll also custom do sounds, dialog, and animations. I'll end up asking for tooling to make sure I can reach every point easily in debug if what we have isn't exhaustive enough (or reasonably so). I'll also want the ability to have pointer arrows (like exploded view) or a way to see what every asset is in code while in game so I can be granular with my coding requests; I may add or remove scenes, mechanics, etc. I'd also need it so I can describe possibly where I'll add new art, sounds, chapters, objects or scenes. I had the idea to add puzzles to locations where you had to get objects and combine them in interesting ways to unlock stuff or discover new clues. I may also have some kind of JSON picker frame work to see the underlying framework that my art will bolt to so I can maybe be more granular in how I want the scene laid out. Like I could select from objects to place and also let you know the JSON spots to put things. I figure that'll be a good way to get a high quality result but I'm open to ideas. I'll likely also need quick sheets that tell me like the period bible, facts, game design, maybe a guide describing the folders so I can understand the structure and logic. I'll need a way to see the dialogue tree options with character, place, and context, and maybe code location so I can do rewrites and say where voice audio needs to go.

You also asked which passes to make and whether they should be prompts or cards, what technology could improve graphics, physics and quality, whether ultracode is needed, and which model and effort to use for each task.

---

## Part 6: The plan

### The Workshop
One page with tabs that runs only on your PC, because the game must never serve `data/` to players.

| Tab | What it does |
|---|---|
| **Go to** | Loads real checkpoints for every step of the story, with notes, pins and pockets intact |
| **Scene** | The exploded view: arrows and labels for every hotspot, person, prop, exit and walk area. Click one for its file, art status, conditions and a **Copy address** button |
| **Layout** | Drag boxes, place objects from a picker, and save to the location JSON through the existing checker |
| **Lines** | Every line with speaker, place, act, conditions, what leads to it, file location and voice status. Edit it there, or see it as a tree |
| **Assets** | Every picture and sound: missing, stand-in or final, and where it is used |

**Addresses are the key idea.** Everything gets a name you can paste into a request:
- "Change `clinic > doc_desk > look > maisie`."
- "Add a lamp at `clinic` 310,190, in front of people."
- "`doc > supper > heard > press` needs voice audio."

Build this instead of using Tiled or LDtk. They handle shapes well, but not this game's conditions, approach points or four-voice lines.

### Quick sheets
Generate these from `data/`, so they can't go stale: cast, places, items, clues, flags (who sets them and who reads them), and a folder guide. Write one-page summaries of the period bible and the game design by hand.

### Puzzles
**The rule:** give the pieces to different people. One townie has the object, another knows how it works, a third notices what it reveals. Keep the first ones optional, so they can't block the story.

| Idea | How it works | Watch out |
|---|---|---|
| **Doc's form pad** | Shade the blank page with a pencil to bring up the word pressed into it | Maisie's Look line already says the word is ACCIDENTAL. That line would have to hint, not tell |
| **The boot print on Gideon's step** | Mix plaster, make a cast, compare it with somebody's boots | The clue already says it is about an eleven and that Gideon takes a seventeen. `docs/FACTS.md` says no clue names the man, so a match to Pruitt would be a story change |
| **A CB radio repair** | Remy fixes it, Trey knows the channel, Maisie records what comes through | Act 1 already has a clue that channel 19 is overheard. This should reveal something new |

### Graphics, sound and physics
- **Layers:** foreground pieces, parallax, and separate lights and water. The biggest visual gain for the work.
- **Lighting and particles:** lamp glow, fog, rain and dust. Night scenes already have simple fireflies. Test on a phone early.
- **Phaser 4:** not yet. Its effects and lighting work differently, so it would be a project of its own.
- **Animation:** add idle and talking before anything fancy. Consider Spine or similar only if frame-by-frame gets painful.
- **Sound:** real files with today's generated sounds as the fallback, separate volume sliders for music, effects and voice, and music that fades between scenes.
- **Voice:** use rough voices to test timing, then record the lines that matter. The game has very roughly 50,000 words, so start with the film scenes and the trial.
- **Physics:** no physics engine. The server controls movement, and random motion could make players see different things. Fake swinging signs and ripples for show.

### The passes, in order
Use **cards** for anything that changes files. Use **plain prompts** for discussion and read-only reviews.

1. **Playtest** with one real group before large changes. The release plan still wants three.
2. **Checkpoints and the Scene view.**
3. **Art foundation:** the style decision, larger pictures if chosen, layers, and film cards that can move.
4. **One finished scene** with final art, sound, voice and a puzzle. The cemetery is a good choice.
5. **Lines tab and voice ids,** then a dialogue pass, one character at a time.
6. **Layout editor and puzzle engine,** using what the finished scene taught you.
7. **The remaining scenes,** one per card.
8. **Final passes:** clue clarity, pacing, phones and accessibility, performance, continuity.

**Two rules that save rework:** rewrite dialogue before recording it, and settle a scene's layout before painting it.

---

## Part 7: Technical notes for whoever builds it

These are proposals, except where they describe the code as it is today.

**Project rules that affect this work** (`.kilocode/rules/`)
- Every `.js` file stays under 250 lines. `scenesDark.js` (249), `scenesTown.js` (247), `scenesFree.js` (239) and `scenesBoat.js` (235) are nearly full.
- `game/` stays pure: no clock, files, sockets or randomness.
- Never serve `data/` from the game server. `public/` never imports `game/` or `server/`.
- No new packages, events, effects or conditions without Robert's yes.
- `npm run check` must be green before every commit.

**Workshop**
- Make it a separate script, for example `npm run workshop`, on its own port and bound to `127.0.0.1`. Don't add routes to `server.js`.
- Saving should validate first, write only if it passes, and keep the file's formatting so diffs stay small.
- The Scene view can start from `public/js/world/world.js`, which already places labels over the stage. The browser gets rects and names today, but not conditions, approach points or walk areas.
- A painted backdrop is one picture. Arrows can point at its hotspots, but not at a painted object that has no hotspot or prop.

**Checkpoints**
- Generate them from the walkthroughs: `playAct1`, `playAct2` and `playAct3` in `tests/helpers/`. All three take `until`. In Act 1 it is a flag or deduction; in Acts 2 and 3 it is a step name.
- Load them through the existing save and restore code (`serialize` and `hydrate` in `game/state.js`).
- Regenerate them when the story changes. **Never regenerate `tests/fixtures/episode2/`.** Those are real old saves, kept to prove that old saves still work.
- For conversations, add a way to open a talk at a chosen node. Saves do not keep open conversations.

**Debug safety**
- Debug jumps are allowed unless `NODE_ENV` is `production`. Render's docs say it sets that for Node services at runtime. Adding it to `render.yaml` as well would remove the doubt.

**Art**
- To swap in a picture: put the PNG in `public/assets/`, then change its row in `data/assets.json` from `graybox` to `placeholder` or `final`.
- Larger art needs changes in `scene.js`, `world.js`, `film.js` and the size specs in the asset list. The game now draws at 360 pixels high and scales up, so bigger files alone won't look sharper.
- Depth today: backdrop -10, props -5, people at their `y` value, fireflies 400. Foreground pieces can use the same `y` sorting.
- Moving film cards need a format, such as layers with simple motion, a sprite sheet or a short video.

**Voice**
- Give each line a permanent id that does not depend on its position, or inserting a line will break the audio links.
- Split mixed strings into parts, each with a speaker, so narration and two voices can be separate files.
- Keep a hash of the text with each recording, so the Lines tab can flag audio that no longer matches.
- Audio filenames and lists can leak the story. Use names that give nothing away, and send only what a player may hear.
- Private lines, such as reads and Delphine's ghosts, must play only for that player.
- Everything must still work with the sound off.

**Puzzles**
- Recipes need `if`, `effects`, and a choice of which ingredients are kept.
- Each new item or recipe needs a step in the walkthrough, and the random-click test must still be able to finish.
- Pockets hold 8 slots, and an item exists only once. A puzzle must never destroy something another one needs.
- Props with more than two states need a small engine and asset-list change.

**After deploying a new place, panel or event,** raise `PROTOCOL_VERSION` in `shared/protocol.js` (now 3), so open pages ask for a reload. Read `docs/ENGINE.md` section 10, Traps, before changing code.

---

## Part 8: Models, effort and ultracode

These are recommendations, not measurements. Medium was the reported default for Opus 5.6 and Sonnet 5.6 in December 2026.

| Work | Model | Effort |
|---|---|---|
| Brainstorming, card writing | Opus 5.6 | medium |
| Workshop design, engine or save changes | Opus 5.6 | high |
| Dialogue and puzzle design | Opus 5.6 | medium to high |
| Workshop tabs, clear cards | Sonnet 5.6 | medium |
| Asset rows, small text fixes, quick sheets | Sonnet 5.6 | low |
| Bulk tagging of lines | Haiku 5.5, then spot-check | low |
| A problem Opus has failed twice | Fable 5.2 | high |

**You don't need ultracode for normal cards.** It runs at extra-high effort and lets Claude launch many helpers at once, which uses much more of your allowance.

- **Worth considering for:** a continuity audit across all three acts, tagging every line for voice, or a last bug hunt before release.
- **Poor fit for:** art direction and dialogue, where you want to steer.

---

## Part 9: Sources

Licences change, so read the model's own licence before you use its output.

- Ultracode: https://claudefa.st/blog/guide/development/ultracode
- Workflows and usage: https://claude.com/blog/introducing-dynamic-workflows-in-claude-code
- Model defaults and pricing: https://www.digitalapplied.com/blog/claude-opus-5-6-sonnet-5-6-pricing-benchmarks
- Phaser 3 to 4 migration: https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md
- Local voice models (Chatterbox is reported as MIT-licensed; XTTS v2 and F5-TTS as non-commercial): https://andrew.ooo/answers/best-open-source-text-to-speech-models-2026/ and https://localaimaster.com/blog/best-local-tts-models
- Render's default settings: https://render.com/docs/environment-variables
- Art model licences: `docs/ART_PIPELINE.md` section 8. It recommends FLUX.2 [klein] 4B, listed there as Apache 2.0, if the game might ever make money.

## Part 10: Robert is leaving a direct copy/paste of the chat that produced this

This is a brainstorming session for Bayou Alibi, not a build card. Do not write code, change files or commit unless I ask.

The game is built: all three acts play to the last card. It is pushed to GitHub but not released. No real group has tested it, and all the art is still drawn in code.

Read docs/MILESTONES.md, SPEC.md, docs/GAME_DESIGN.md, docs/ENDGAME.md, and "Where things stand" in docs/HANDOFF.md. Skip docs/HANDOFF_ACT3.md and the finished cards. Search docs/FACTS.md for any person or place we discuss. If a doc and data/ disagree, data/ is right. I have decided against a sensitivity read, so do not bring it up.

Some of my future plans:

I'll do the art when I have my 4090. I'll also custom do sounds, dialog, and animations. I'll end up asking for tooling to make sure I can reach every point easily in debug if what we have isn't exhaustive enough (or reasonably so). I'll also want the ability to have pointer arrows (like exploded view) or a way to see what every asset is in code while in game so I can be granular with my coding requests; I may add or remove scenes, mechanics, etc. I'd also need it so I can describe possibly where I'll add new art, sounds, chapters, objects or scenes. I had the idea to add puzzles to locations where you had to get objects and combine them in interesting ways to unlock stuff or discover new clues. I may also have some kind of JSON picker frame work to see the underlying framework that my art will bolt to so I can maybe be more granular in how I want the scene laid out. Like I could select from objects to place and also let you know the JSON spots to put things. I figure that'll be a good way to get a high quality result but I'm open to ideas. I'll likely also need quick sheets that tell me like the period bible, facts, game design, maybe a guide describing the folders so I can understand the structure and logic. I'll need a way to see the dialogue tree options with character, place, and context, and maybe code location so I can do rewrites and say where voice audio needs to go. I just want to discuss it for now my ideas.

Give me ideas for the above. Also lets talk about what

passes we can or should make whether in a prompt or maybe making cards to be more focused, possible technologies I can incorporate to improve graphics, physics, game quality. When would we need ultracode mode? Or would we need that. Recommend model type and intensity recommendation for tasks.

I've read the docs and checked the existing tools against your ideas. Nothing was changed.

What I found first
The debug drawer isn't enough. It has 24 jumps, but only 2 in Act 1 and 4 in Act 2, and those 4 all go to the act's opening.
Jumps make fake states. They set flags but not notes, pins or deductions, and they never clear old flags.
Two tabs don't work. Scene is a placeholder. Inspector reads objectives and flags, which the server never sends.
A PNG would freeze an animated film card. The 81 cards are drawn as moving code, but a file is shown as a still.
There is only one picture layer behind people. Nobody can walk behind a tree or a counter.
Voice needs a data change. Lines have no ids, and one string often mixes two speakers and narration. Doc's press reply is an example.
Combining is thin. There are 9 items and one recipe. A recipe can't set a flag, give a clue or keep an ingredient.
The main idea: one local "Workshop"

I'd build your tools as tabs in one page that runs only on your PC, since the game must never serve data/ to players.

Tab	What it does
Go to	Loads real checkpoints. The test walkthroughs already play the story step by step, so they can save a snapshot after each step, with notes, pins and pockets intact
Scene	Your exploded view: arrows and labels for every hotspot, person, prop, exit and walk area. Click one for its file, art status, conditions and a Copy address button
Layout	Drag boxes, place objects from a picker, and save to the location JSON through the existing checker
Lines	Every line with speaker, place, act, conditions, what leads to it, file location and voice status. Edit it there, or view it as a tree
Assets	Every picture and sound: missing, stand-in or final, and where it's used

Addresses matter most. You could say "change clinic > doc_desk > look > maisie" or "add a lamp at clinic 310,190", and I'd know exactly what you mean.

I'd build this instead of using Tiled or LDtk. They handle shapes well, but not your conditions, approach points or four-voice lines.

Quick sheets: generate them from data/ so they can't go stale: cast, places, items, flags, and a folder guide. The period bible and game design only need a one-page summary each.

Puzzles

Give the pieces to different people. One townie has the object, another knows how it works, and a third notices what it reveals. Keep the first ones optional, so they can't block the story. Three that fit:

Doc's form pad: Maisie already sees the word pressed into the blank page. Add a pencil, and shading it becomes a puzzle.
The gray boot print on Gideon's step: mix plaster, make a cast, then compare it with somebody's boots.
A CB radio repair: Remy fixes it, Trey knows the channel, and Maisie records what comes through.

The engine would need richer recipes and props with more than two states.

Graphics, sound and physics
Layers: foreground pieces, parallax, and separate lights or water. This is the biggest visual gain for the work.
Lighting and particles: lamp glow, fog, rain, dust and fireflies. Phaser 3.90 can do these, so I wouldn't move to Phaser 4 yet; its effects and lighting work differently.
Animation: walking has 3 frames today. Add idle and talking first. Consider Spine or similar only if frame-by-frame gets painful.
Sound: real files with the current synth as fallback, separate volume sliders, and music that fades by scene.
Voice: use scratch voices to test timing, then record the lines that matter. Chatterbox is reported as MIT-licensed, but check the licence yourself. The game has very roughly 50,000 words, so start with film scenes and the trial.
Physics: skip a physics engine. The server controls movement, and random motion could desync players. Fake swinging signs and ripples for show.
Passes, in order

Use cards for anything that changes files, and plain prompts for discussion or read-only reviews.

Playtest with one real group before large changes.
Checkpoints and Scene view.
Art foundation: resolution, layers, animated cards.
One finished scene with final art, sound, voice and a puzzle. The cemetery is a good candidate.
Lines tab and voice ids, followed by a dialogue pass, one character at a time.
Layout editor and puzzle engine, using what the finished scene taught us.
Remaining scenes, one per card.
Final passes: clue clarity, pacing, phone and accessibility, performance, and continuity.

Rewrite dialogue before recording it, and settle a scene's layout before painting it.

Models and effort

These are my judgment. Medium is the reported default for both Opus 5.6 and Sonnet 5.6.

Work	Model	Effort
Brainstorming, card writing	Opus 5.6	medium
Workshop design, engine or save changes	Opus 5.6	high
Dialogue and puzzle design	Opus 5.6	medium to high
Workshop tabs, clear cards	Sonnet 5.6	medium
Asset rows, small text fixes, quick sheets	Sonnet 5.6	low
Bulk tagging of lines	Haiku 5.5, then spot-check	low
A problem Opus has failed twice	Fable 5.2	high

You don't need ultracode for normal cards. It runs at extra-high effort and lets Claude launch many subagents, which uses much more of your allowance. It could pay off for a full continuity audit across all three acts, tagging every line for voice, or a last bug hunt before release. It's a poor fit for art direction or dialogue, where you'll want to steer.

The decision to make first

Art is currently locked to 640x360, 72x72 faces and 32 colors. That suits true pixel art but throws away most of what your 4090 can paint. I'd keep the 640x360 coordinates so no hotspot moves, and allow art at two or three times that size. Changing this later means redoing finished art.

Do you want true 1991 pixel art, or higher-resolution painted art with a 1991 feel?

put all of the contents of this into a file that I can email to myself because I'm switching to claude on my 4090 now. Add any additional information you think is important as the future building will happen there where I don't have access to these sessions.

Attach this to an email to yourself. It contains story spoilers.

md
BAYOU_ALIBI_HANDOFF.md
17.6 kB

The handoff file is ready to attach to an email: BAYOU_ALIBI_HANDOFF.md. It's in C:\dev\bayou-alibi, about 18 KB, and opens in any text editor.

From our session: your original ideas word for word, plus everything I suggested about the tools, puzzles, graphics, sound, order of passes, models and ultracode. It also has the source links.

What I added:

Setup steps for the new PC, and what won't come with the clone. Your saved parties stay in the old PC's browser.
Two prompts to paste into Claude: one to pick up this discussion, and one to start writing cards.
Technical notes for whoever builds the tools, including project rules and traps.
Outdated docs: a few still list the push and the sensitivity read as things to do.
The art style choice, marked as still open. I recommend trying the cemetery and Tolliver's face both ways before you commit.

I also checked my puzzle ideas against the story, and two need care. Matching the boot print to Pruitt would name him, which the clues deliberately avoid. Maisie's line at Doc's desk already gives away the word on the form pad.

Your game is fully pushed to GitHub, so the new PC can clone everything except this file. I haven't committed it, so email it or copy it over. It contains spoilers, so don't forward it to playtesters.
