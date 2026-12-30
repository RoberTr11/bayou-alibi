// Payload validation for every client -> server event. The engine calls validatePayload() first.
import { EV, LIMITS, TOWNIE_IDS, VERBS, EMOTES, OFFER_CHOICES, RIVER_ACTIONS } from './protocol.js';

const bad = (message) => ({ ok: false, code: 'BAD_PAYLOAD', message });
const good = (value) => ({ ok: true, value });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isId = (v) => typeof v === 'string' && /^[A-Za-z0-9_:-]{1,64}$/.test(v);
const isIndex = (v) => Number.isInteger(v) && v >= 0 && v < 24;
const isTownie = (v) => TOWNIE_IDS.includes(v);

export function cleanText(text, max) {
  if (typeof text !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const t = text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return t.length > 0 ? t : null;
}

export function normalizePartyCode(code) {
  if (typeof code !== 'string') return null;
  const c = code.trim().toUpperCase();
  return /^[A-Z]{4}$/.test(c) ? c : null;
}

const id = (key) => (p) => (isId(p[key]) ? good({ [key]: p[key] }) : bad(key));
const index = (p) => (isIndex(p.index) ? good({ index: p.index }) : bad('index'));
const point = (p) => (isNum(p.x) && isNum(p.y) ? good({ x: p.x, y: p.y }) : bad('x and y must be numbers'));

const validators = {
  [EV.PARTY_CREATE]: (p) => {
    const name = cleanText(p.name, LIMITS.NAME_MAX);
    return name && isTownie(p.townieId) ? good({ name, townieId: p.townieId }) : bad('name and townieId required');
  },
  [EV.PARTY_JOIN]: (p) => {
    const partyCode = normalizePartyCode(p.partyCode);
    const name = cleanText(p.name, LIMITS.NAME_MAX);
    if (!partyCode || !name) return bad('partyCode and name required');
    if (p.townieId !== undefined && !isTownie(p.townieId)) return bad('townieId');
    return good({ partyCode, name, townieId: p.townieId });
  },
  [EV.PARTY_REJOIN]: (p) => {
    const partyCode = normalizePartyCode(p.partyCode);
    return partyCode && isId(p.playerToken) ? good({ partyCode, playerToken: p.playerToken }) : bad('partyCode and playerToken required');
  },
  [EV.PARTY_RESTORE]: (p) => (isObj(p.snapshot) && isId(p.playerToken)
    ? good({ snapshot: p.snapshot, playerToken: p.playerToken }) : bad('snapshot and playerToken required')),
  [EV.TOWNIE_TAKE]: (p) => (isTownie(p.townieId) ? good({ townieId: p.townieId }) : bad('townieId')),
  [EV.TOWNIE_FOLLOW]: (p) => (isTownie(p.townieId) ? good({ townieId: p.townieId, follow: p.follow === true }) : bad('townieId')),
  [EV.MOVE_TO]: point,
  [EV.PING_PLACE]: point,
  [EV.EXIT_USE]: id('exitId'),
  [EV.TRAVEL]: id('locationId'),
  [EV.ACT]: (p) => {
    if (!isId(p.targetId) || !VERBS.includes(p.verb)) return bad('targetId and verb required');
    if (p.itemId !== undefined && !isId(p.itemId)) return bad('itemId');
    return good({ targetId: p.targetId, verb: p.verb, itemId: p.itemId });
  },
  [EV.ITEM_GIVE]: (p) => (isTownie(p.townieId) && isId(p.itemId) && (p.from === undefined || isTownie(p.from))
    ? good({ townieId: p.townieId, itemId: p.itemId, from: p.from }) : bad('townieId, itemId')),
  [EV.ITEM_COMBINE]: (p) => (isId(p.a) && isId(p.b) && p.a !== p.b ? good({ a: p.a, b: p.b }) : bad('a, b')),
  [EV.TALK_CHOOSE]: index,
  [EV.TALK_SUGGEST]: index,
  [EV.TALK_PAGE]: (p) => ([1, -1].includes(p.dir) ? good({ dir: p.dir }) : bad('dir')),
  [EV.TALK_PRESENT]: id('id'),
  [EV.CLUE_PIN]: (p) => (isId(p.clueId) && ['hand', 'cb'].includes(p.via) ? good({ clueId: p.clueId, via: p.via }) : bad('clueId, via')),
  [EV.BOARD_LINK]: (p) => (isId(p.a) && isId(p.b) && p.a !== p.b ? good({ a: p.a, b: p.b }) : bad('a, b')),
  [EV.OFFER_CHOOSE]: (p) => (OFFER_CHOICES.includes(p.choice) ? good({ choice: p.choice }) : bad('choice')),
  [EV.VOTE_CAST]: id('option'),
  [EV.SCRIPT_DONE]: (p) => (isId(p.scriptId) && isIndex(p.beat) ? good({ scriptId: p.scriptId, beat: p.beat }) : bad('scriptId and beat')),
  [EV.RIVER_DO]: (p) => (RIVER_ACTIONS.includes(p.action) ? good({ action: p.action }) : bad('action')),
  [EV.CHAT_SAY]: (p) => {
    const text = cleanText(p.text, LIMITS.CHAT_MAX);
    return text ? good({ text, radio: p.radio === true }) : bad('text');
  },
  [EV.EMOTE_PLAY]: (p) => (EMOTES.includes(p.emote) ? good({ emote: p.emote }) : bad('emote')),
  [EV.DEBUG_JUMP]: (p) => {
    const out = {};
    if (p.presetId !== undefined) {
      if (!isId(p.presetId)) return bad('presetId');
      out.presetId = p.presetId;
    }
    if (p.act !== undefined) {
      if (typeof p.act !== 'number' && typeof p.act !== 'string') return bad('act');
      out.act = p.act;
    }
    if (p.locationId !== undefined) {
      if (!isId(p.locationId)) return bad('locationId');
      out.locationId = p.locationId;
    }
    if (p.flag !== undefined) {
      if (!isId(p.flag)) return bad('flag');
      out.flag = p.flag;
    }
    if (p.value !== undefined) {
      if (typeof p.value !== 'boolean' && typeof p.value !== 'number' && typeof p.value !== 'string') return bad('value');
      out.value = p.value;
    }
    if (p.flags !== undefined) {
      if (!isObj(p.flags)) return bad('flags');
      out.flags = p.flags;
    }
    if (p.itemId !== undefined) {
      if (!isId(p.itemId)) return bad('itemId');
      out.itemId = p.itemId;
    }
    if (p.items !== undefined) {
      if (!Array.isArray(p.items) || !p.items.every(isId)) return bad('items');
      out.items = p.items;
    }
    if (p.scriptId !== undefined) {
      if (!isId(p.scriptId)) return bad('scriptId');
      out.scriptId = p.scriptId;
    }
    return good(out);
  },
};

export function validatePayload(event, payload) {
  const input = payload ?? {};
  if (!isObj(input)) return bad('payload must be an object');
  const fn = validators[event];
  return fn ? fn(input) : good(input);
}
