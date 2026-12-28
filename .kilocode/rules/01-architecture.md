# 01 Architecture (always on)

*Bayou Alibi*: one to four players, online co-op point-and-click. The engine is built. Most tasks are **data**.

## Words
**party**: one game, joined with a 4-letter code. **player**: a person in a browser. **townie**: one of the four bodies (`remy`, `maisie`, `trey`, `delphine`). **location**: one place. **clue**: a private note. **pin**: a clue on the shared board. **deduction**: two pins tied together. **read**: what one townie notices in a conversation. **hold**: something a townie keeps doing while standing still. **view**: everything one browser is allowed to know.

## Never break these
1. `pingTimeout: 60000`, `pingInterval: 25000`, host `0.0.0.0`, `process.env.PORT || 3000`, `/healthz`.
2. **Never delete a player.** A drop sets `connected = false`. Their townie stays in the game and can be borrowed.
3. **`game/` is pure.** No `Date.now`, timers, randomness, sockets, files or DOM. Use what the engine passes in as `g`.
4. **Browsers get views, not data.** Never serve `data/`. Never put a token or the solution in a view. `public/` never imports `game/` or `server/`.
5. Event names only from `EV`. Effect ops only from `EFFECT_OPS`. Conditions only from `CONDITION_KEYS`.
6. Every `.js` file under 250 lines.
7. No dead ends. Items exist once and never leave the party. Every wait has a timeout. An absent player never blocks anyone.
8. Player text goes on the page with `textContent` (the `el()` helper does), never `innerHTML`.
9. ESM, no TypeScript, no bundler, no new dependencies, Phaser pinned at 3.90.0.

## Writing
Clues say what was seen, never what it means. Short lines. Jokes come from character. The town is prejudiced; the game's own voice is not.
