// shared/protocol.js: single source of truth for event names, limits and vocabularies.
// Editing this file is a CONTRACT CHANGE (see .kilocode/rules/02-contracts.md).
export const PROTOCOL_VERSION = 3;

export const EV = Object.freeze({
  // server -> client. State always arrives as one full, filtered VIEW. The rest are one-off moments.
  SERVER_HELLO: 'server:hello',
  VIEW: 'view',
  SAY: 'say',
  NOTICE: 'notice',
  BEAT: 'beat',
  CUE: 'cue',
  SNAPSHOT: 'snapshot',
  CHAT: 'chat',
  EMOTE: 'emote',
  PING: 'ping',
  // client -> server
  PARTY_CREATE: 'party:create',
  PARTY_JOIN: 'party:join',
  PARTY_REJOIN: 'party:rejoin',
  PARTY_RESTORE: 'party:restore',
  PARTY_START: 'party:start',
  TOWNIE_TAKE: 'townie:take',
  TOWNIE_FOLLOW: 'townie:follow',
  MOVE_TO: 'move:to',
  EXIT_USE: 'exit:use',
  TRAVEL: 'travel:to',
  ACT: 'act',
  ITEM_GIVE: 'item:give',
  ITEM_COMBINE: 'item:combine',
  TALK_CHOOSE: 'talk:choose',
  TALK_PAGE: 'talk:page',
  TALK_PRESS: 'talk:press',
  TALK_PRESENT: 'talk:present',
  TALK_FLOOR: 'talk:floor',
  TALK_SUGGEST: 'talk:suggest',
  TALK_LEAVE: 'talk:leave',
  CLUE_PIN: 'clue:pin',
  BOARD_LINK: 'board:link',
  BOARD_SECOND: 'board:second',
  BOARD_DROP: 'board:drop',
  OFFER_CHOOSE: 'offer:choose',
  VOTE_CAST: 'vote:cast',
  VOTE_CLOSE: 'vote:close',
  SCRIPT_DONE: 'script:done',
  SCRIPT_SKIP: 'script:skip',
  RIVER_DO: 'river:do',
  HINT_ASK: 'hint:ask',
  CHAT_SAY: 'chat:say',
  EMOTE_PLAY: 'emote:play',
  PING_PLACE: 'ping:place',
  DEBUG_JUMP: 'debug:jump',
});

export const ALL_EVENTS = new Set(Object.values(EV));

export const ERR = Object.freeze({
  PARTY_NOT_FOUND: 'PARTY_NOT_FOUND',
  NOT_IN_PARTY: 'NOT_IN_PARTY',
  PARTY_FULL: 'PARTY_FULL',
  TOWNIE_TAKEN: 'TOWNIE_TAKEN',
  BAD_PAYLOAD: 'BAD_PAYLOAD',
  NOT_HOST: 'NOT_HOST',
  NOT_HERE: 'NOT_HERE',
  NOT_WALKABLE: 'NOT_WALKABLE',
  INVENTORY_FULL: 'INVENTORY_FULL',
  NO_ITEM: 'NO_ITEM',
  RATE_LIMITED: 'RATE_LIMITED',
  LOCKED: 'LOCKED',
  NOT_FLOOR: 'NOT_FLOOR',
  WRONG_STATE: 'WRONG_STATE',
});

export const LIMITS = Object.freeze({
  MAX_PLAYERS: 4,
  INVENTORY_SLOTS: 8,
  NAME_MAX: 16,
  CHAT_MAX: 140,
  WALK_SPEED: 170, // px per second sideways, in authored 640x360 space. Up and down is slower: DEPTH in geometry.js
  RATE_PER_SEC: { default: 15, move: 8, chat: 3 },
  FLOOR_IDLE_MS: 45000, // after this anyone may take the floor in a conversation
  BEAT_TIMEOUT_MS: 45000, // a cutscene beat never waits longer than this
  RIVER_DRIFT_MS: 45000, // nobody steers for this long, and the current does
  SNAPSHOT_EVERY_MS: 5000,
  PARTY_IDLE_EXPIRE_MS: 12 * 60 * 60 * 1000,
});

export const TOWNIE_IDS = Object.freeze(['remy', 'maisie', 'trey', 'delphine']);
export const FACINGS = Object.freeze(['left', 'right', 'up', 'down']);
export const VERBS = Object.freeze(['look', 'use', 'talk', 'take']);
export const OFFER_CHOICES = Object.freeze(['take', 'refuse', 'wait', 'confess']);
export const RIVER_ACTIONS = Object.freeze(['port', 'starboard', 'slow', 'full', 'light_port', 'light_starboard', 'hail']);
export const EMOTES = Object.freeze(['wave', 'laugh', 'shrug', 'point', 'scared', 'cheer']);

// Allowed effect ops in data files (docs/DATA_SCHEMAS.md). Unknown ops fail validate-data.
export const EFFECT_OPS = Object.freeze([
  'clue', 'pin', 'flag', 'unflag', 'giveItem', 'takeItem', 'setState', 'startTalk',
  'startScript', 'startVote', 'startRiver', 'advanceAct', 'hold', 'say', 'cue',
]);

// Allowed cutscene command ops in data/scripts/*.json. Unknown ops fail validate-data.
export const CMD_OPS = Object.freeze(['card', 'caption', 'say', 'taps', 'sfx', 'wait', 'shake', 'letter']);
