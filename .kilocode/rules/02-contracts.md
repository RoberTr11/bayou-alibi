# 02 Contracts (always on)

`shared/protocol.js` is the source of truth. State shapes: `docs/ENGINE.md` section 3. Data shapes: `docs/DATA_SCHEMAS.md`.

## Browser to server (each gets an ack `{ ok: true, ... }` or `{ ok: false, code, message }`)
| Event | Payload |
|---|---|
| `party:create` / `party:join` / `party:rejoin` | `{name, townieId}` / `{partyCode, name, townieId?}` / `{partyCode, playerToken}` |
| `party:restore` / `party:start` | `{snapshot, playerToken}` / `{}` |
| `townie:take` / `townie:follow` | `{townieId}` / `{townieId, follow}` |
| `move:to` / `exit:use` / `travel:to` | `{x, y}` / `{exitId}` / `{locationId}` |
| `act` | `{targetId, verb, itemId?}` |
| `item:give` / `item:combine` | `{townieId, itemId, from?}` / `{a, b}` |
| `talk:choose` / `talk:suggest` / `talk:page` | `{index}` / `{index}` / `{dir}` |
| `talk:press` / `talk:present` / `talk:floor` / `talk:leave` | `{}` / `{id}` / `{}` / `{}` |
| `clue:pin` | `{clueId, via: "hand"\|"cb"}` |
| `board:link` / `board:second` / `board:drop` | `{a, b}` / `{}` / `{}` |
| `vote:cast` / `vote:close` | `{option}` / `{}` |
| `offer:choose` | `{choice: "take"\|"refuse"\|"wait"\|"confess"}`, acks `{ok, reply}` |
| `script:done` / `script:skip` | `{scriptId, beat}` / `{}` |
| `river:do` | `{action: "port"\|"starboard"\|"slow"\|"full"\|"light_port"\|"light_starboard"\|"hail"}` |
| `hint:ask`, `chat:say`, `emote:play`, `ping:place` | `{}`, `{text, radio?}`, `{emote}`, `{x, y}` |

## Server to browser
| Event | What |
|---|---|
| `view` | everything this player may know, complete, after every change. `view.river` is different for every station |
| `say`, `notice`, `cue`, `chat`, `emote`, `ping` | moments that are over once shown |
| `beat` | one film beat to play |
| `snapshot` | the save, host only |
| `server:hello` | epoch and protocol version |

Need something that is not here? Stop and write `CONTRACT CHANGE REQUESTED: <what and why>`.
