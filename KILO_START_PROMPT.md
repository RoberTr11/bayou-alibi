# Prompts to paste

## A. First time in Kilo (Code mode)
```
Read AGENTS.md, .kilocode/rules/01-architecture.md and 02-contracts.md, and docs/tasks/INDEX.md. Do not write code.
Tell me: (a) the nine things you will never break, in your own words, (b) the difference between a player and a townie, (c) what a hold is.
Then run npm run check and show me the last ten lines. Stop.
```

## B. Every card after that (a new Kilo task each time)
```
go E1.4
```

## C. If it drifts
```
Stop. Re-read .kilocode/rules/01-architecture.md. List every rule your last change broke, revert everything outside the card, run npm run check, and report.
```

## D. Bring a tier A card to Claude (attach the project zip without node_modules)
```
Read AGENTS.md, docs/ENGINE.md and docs/tasks/<ID>.md. Build the card, run npm run check, and give me back the changed files.
```

## E. After a play-test night (Claude)
```
Here are my notes from docs/playtest-1.md. Read docs/GAME_DESIGN.md section 8. Where did the game fail them, and what is the smallest change that fixes it?
```

## F. The next episode's cards (Claude)
```
Episode <N-1> has been played by real people. Read docs/ENDGAME.md and docs/tasks/_TEMPLATE.md and write the cards for Episode <N>. Do not build them yet.
```
