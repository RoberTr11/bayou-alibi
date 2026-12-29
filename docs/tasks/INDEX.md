# TASK CARDS

One card, one session, one commit. The engine is built, so most cards are writing.

**S**: any model, including free ones. **M**: Gemini Flash class or better. **A**: bring it to Claude. **Human**: you.

| Card | Title | Tier |
|---|---|---|
| [E1.1](E1.1.md) | Install, check, play | S |
| [E1.2](E1.2.md) | GitHub and Render | S (you do the clicks) |
| [E1.3](E1.3.md) | Play-test night | S (human) |
| [E1.4](E1.4.md) | Comfort settings | S |
| [E1.5](E1.5.md) | First real portrait | M (art) |
| [E1.6](E1.6.md) | First real backdrop | M (art) |
| [E1.7](E1.7.md) | Something to listen to | S |
| [E2.1](E2.1.md) | Open Act 2 | M |
| [E2.2](E2.2.md) | The Offers | A |
| [E2.3](E2.3.md) | The Back Room | M |
| [E2.4](E2.4.md) | The Lucky Delta Lady | M |
| [E2.5](E2.5.md) | Four honest witnesses | A (bring to Claude: it is writing) |
| [E2.6](E2.6.md) | Listen and compare | M |
| [E2.7](E2.7.md) | Magnolia Rest, the clinic, Plant Row | M (one place per session) |
| [E2.8](E2.8.md) | The Village, the carnival, the botanica | M (one place per session) |
| [E2.9](E2.9.md) | The heist | A |
| [E2.10](E2.10.md) | The Police Jury | M |
| [E2.11](E2.11.md) | Walkthrough and monkey for Act 2 | A |
| [E3.1](E3.1.md) | Open Act 3 | M |
| [E3.2](E3.2.md) | Claire and the VHS | A (writing) |
| [E3.3](E3.3.md) | Make Him Run | A |
| [E3.4](E3.4.md) | The wrong apostrophe | M |
| [E3.5](E3.5.md) | Free Hope | A (writing) |
| [E3.6](E3.6.md) | The eye the sun likes better | M |
| [E3.7](E3.7.md) | The Mayor's headache | M |
| [E3.8](E3.8.md) | The Route Book | A |
| [E3.9](E3.9.md) | The trial | A |
| [E3.10](E3.10.md) | A river for four | A (engine; changes the contract, ask Robert) |
| [E3.11](E3.11.md) | Last Call on the Bend | A (writing) |
| [E3.12](E3.12.md) | Freedmen's Bar | A (writing) |
| [E3.13](E3.13.md) | Dusk | A (writing) |
| [E3.14](E3.14.md) | Walkthrough and monkey for Act 3 | A |
| [E3.15](E3.15.md) | Release | S (human) |

**Order.** E3.1 first. E3.2 to E3.8 in any order, except that E3.5 needs the page from E3.4. E3.10 depends on nothing after E3.1, so it can be built early. Then E3.9, E3.11, E3.12, E3.13 and E3.14, in that order.

## Act 3, settled for every card
Written in December 2026, from the design and from what Acts 1 and 2 really left in `data/`. **(proposed)** is waiting for Robert.

- **Nothing on Friday is compulsory (proposed).** `ENDGAME` 5.1 gives the trial four pieces of evidence, and section 6 has an ending for parties that never found them. Both are true if the town can finish what the party started. So every statement at the trial has a piece that breaks it, and a person who stands up when nobody has that piece. The table is in E3.9.
- **Friday is one open day.** All of Act 2 stays open too. Writing yourselves into Saturday closes it for good, and says so.
- **Two results, kept apart (proposed).** The case has three endings (`won_gold`, `won_silver`, neither). Josie has three (`josie_called`, `josie_book`, neither). Gold needs her call. Nothing else ties them together.
- **"The Offers settled"** means nobody is still keeping quiet when the trial starts. Refused, confessed and never answered all count as settled.
- **The river waits (proposed).** No three-second snags. See E3.10.
- **Starting a card in a new session:** `docs/HANDOFF.md`. The Act 2 cleanup is done, and its notes are in `docs/HANDOFF_ACT3.md`.
- **Room to paint:** `scenesTown.js` and `scenesDark.js` are full. Props go in `scenesProps.js`, and new places in a new file.
- **Lost in Act 1:** `rope_burn`, `pedestal_call`, `chisel_man`. A party may not have them. Never need them.
- **Paid for:** `winch_counter`, `heard_wendell`, `untouched_plate`, `ghost_remembers`. Somebody may be keeping one back until the trial. Never need them either.
- **Every card** adds its step to `tests/helpers/act3.js`, gives new clues and deductions `"act": 3`, and writes what it invents into `docs/FACTS.md`.
