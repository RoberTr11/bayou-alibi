# BUILD_GUIDE: from this folder to game night

## 0. The short answer
1. **Act 1 already runs.** Install it, play it, put it online, and play it with friends **before** building anything else (cards E1.1 to E1.3).
2. **The rest of the game is mostly writing**, not programming. Places, people, clues and conversations are JSON files that the existing engine plays.
3. **Claude writes the hard scenes and the few hard pieces of code**, in the Claude chat or in Anthropic's own Claude Code. Claude Pro logins do not work inside Kilo.
4. **Kilo does the small cards** with a free or cheap model.
5. **ComfyUI replaces placeholder art one file at a time.** The game looks finished enough to play without it.
6. **Deploying is `git push`.**

## 1. What you need
| Thing | Where | Cost |
|---|---|---|
| Node.js 22 LTS (20 or newer works) | PC | free |
| Git for Windows | PC | free |
| VS Code + the **Kilo Code** extension | PC | free |
| A Kilo account (free sign-in) | browser | free |
| A coding model: pick from section 2 | | free to cheap |
| GitHub account (you have `RoberTr11`) | browser | free |
| Render account (sign in with GitHub) | browser | free tier |
| ComfyUI + FLUX.2 klein 4B | PC (4090) | free |
| Optional: Aseprite or LibreSprite for sprite cleanup | PC | free / paid |

## 2. Choosing the coding model (the real decision)
| Option | Good for | Catch |
|---|---|---|
| **Kilo free models** (`Auto Free`, or type "free" in the model picker) | S cards, trying things | The free list changes over time; free endpoints may log prompts, so never paste secrets |
| **Gemini through your own AI Studio key** (Flash, Flash-Lite) | S and M cards | Free-tier limits are per project and per day, they change by model, and agent loops burn requests fast. One developer reports a free limit of just 20 requests a day on Gemini 3.8 Flash. Look at your live limits in AI Studio before relying on it, and consider enabling billing with a hard budget cap |
| **Local Qwen on the 4090** (Ollama or LM Studio, set as a provider in Kilo) | S cards, boilerplate, unlimited and private | Small context and weaker planning. Set the context window to the biggest your VRAM allows. Keep cards small |
| **Claude Code** (Anthropic's own CLI, on your Pro plan) or **this chat** | A cards, card writing, content | Limits apply to a Pro plan. Kilo's marketing says full Claude Code is no longer on the $20 plan while Anthropic's help pages say Pro can connect; check Settings, Usage on your plan |
| **Anthropic API key inside Kilo** | A cards without leaving VS Code | Pay per token |

**My recommendation.** The hard code is done, so the best model for most cards now is the best *writer*. Use Claude for A cards and for dialogue. Use Gemini Flash or a free model for S and M cards. If a model fails a card twice, move it up a tier.

### How the Claude loop works
1. Zip the project without `node_modules` and `dist` and attach it in the Claude chat.
2. Paste prompt D from `KILO_START_PROMPT.md` with the card id.
3. Put the files Claude returns into the project, run `npm run check`, play it, commit.

## 3. Set up your PC (once)
1. Install Node.js 22 LTS, Git and VS Code. In a new terminal, `node -v` must say 20 or higher.
2. Unzip to a short path such as `C:\dev\bayou-alibi`. Open that folder in VS Code.
3. In the VS Code terminal:
   ```
   npm install
   npm run check
   npm start
   ```
   Open http://localhost:3000 and choose **Start a party**, then **Start alone**.
4. Try it as four people: open four tabs, one party, one townie each. Send Delphine to the cemetery and look at the other three tabs.
5. Install the **Kilo Code** extension, sign in, restart VS Code once, and paste prompt A from `KILO_START_PROMPT.md`.
6. **Windows trap:** never create files with PowerShell `>`. Older versions write a format git cannot read.

## 4. The daily loop
1. Pick a card in `docs/tasks/`. Read it yourself.
2. In a **new** Kilo task: `go E1.4`. (Tier A: prompt D, in Claude.)
3. Look at the diff. If it touched files that are not on the card, prompt C.
4. `npm run check`. It must be green.
5. **Play it.** `npm run demo`, open `dist/solo-demo.html` on your phone, or four tabs.
6. `git add -A`, `git commit -m "E1.4 comfort settings"`, `git push`.

## 5. GitHub and Render (card E1.2)
1. **PC:** `git init -b main`, `git add -A`, `git commit -m "Starter"`. Check `git status` shows no `node_modules`.
2. **Browser:** github.com, New repository, name `bayou-alibi`, private is fine, no README.
3. **PC:** run the two commands GitHub shows (`git remote add origin ...`, `git push -u origin main`). If Git asks to sign in, use the browser prompt.
4. **Browser:** render.com, New, Web Service, connect GitHub, pick the repo. Settings: Runtime Node, Build `npm install`, Start `npm start`, Instance type **Free**, Health Check Path `/healthz`, environment variable `NODE_VERSION` = `20`. (Or choose Blueprint and let `render.yaml` fill this in.)
5. Wait for the deploy. Open the URL: the title screen. Auto-deploy on push is on by default.
6. **Know the free tier.** It sleeps after about 15 idle minutes and wakes in about a minute; the disk is wiped on every sleep, restart and redeploy; the game is built for that (parties live in memory, the host's browser keeps the save, everyone sees a "server restarted" banner and the host reloads and picks "Restore your save"; everyone else reconnects by themselves). For game night, open the URL a couple of minutes early so the first player does not wait.

## 6. Writing a scene yourself
You do not need a model for this. Open `data/talks/sarge.json`, change a line, run `npm run check`, reload. The shapes are in `docs/DATA_SCHEMAS.md`. Three habits that make scenes work:
- Write what a townie *notices*, not what it means.
- Give two different people something. That is what makes the room talk.
- Cut the first line. It was throat-clearing.

## 7. Art track
`docs/ART_PIPELINE.md`. Order: Tolliver's three faces, the cemetery, the other faces, the other places, the film cards, the walking figures last.

## 8. When something goes wrong
| Symptom | Fix |
|---|---|
| `npm run check` prints `[DATA]` lines | Each one names the file and the id. Fix from the top |
| A conversation does nothing | A condition is false. `?debug=1`, then `bayou.view` in the console |
| Kilo ignores the rules | Restart VS Code; the opened folder must be the project root |
| Phaser 4 appeared | Somebody ran `npm install phaser`. Put `3.90.0` back |
| Render deploy fails | Start command must be `npm start`; `NODE_VERSION` 20 |
| Friends cannot connect | They need the `https://` Render address, and a minute if it was asleep |
| "The server restarted" | Host reloads, picks "Restore your save". Everyone else waits a few seconds |
| ComfyUI out of memory | Close other GPU programs; use klein 4B |

## 9. Release checklist
- Three groups of strangers finished it without help.
- `npm run check` green, including a walkthrough and a monkey for every act.
- Sensitivity read done on the Latanier family, the carnival cast and the period dialogue; the invented name confirmed.
- Licences for the art models recorded in `docs/ART_PIPELINE.md` section 8.
- No secrets in the repo.
