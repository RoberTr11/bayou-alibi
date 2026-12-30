// Conversations and testimony. One per location, so a split party can talk in two places at once.
// Everyone present sees the same node. Each townie also gets a private READ that only they notice.
import { ERR, EV, LIMITS } from '../shared/protocol.js';
import { fail, ok, townieOf, towniesAt, connected, controllerOf, packOf } from './state.js';
import { applyEffects, learn, giveItem, passes } from './effects.js';

const nodeOf = (g, talk) => g.content.talks[talk.id].nodes[talk.node];

export function start(g, party, who, talkId) {
  const loc = party.townies[who].locationId;
  const def = g.content.talks[talkId];
  const entry = (def.starts ?? []).find((s) => passes(party, who, s.if));
  party.talks[loc] = { id: talkId, loc, node: null, floor: who, floorAt: g.now(), page: 0, reply: null, patience: 0, suggest: {}, pressed: [] };
  go(g, party, party.talks[loc], entry?.node ?? def.start);
}

function go(g, party, talk, nodeId) {
  if (!nodeId) { delete party.talks[talk.loc]; return; }
  Object.assign(talk, { node: nodeId, page: 0, reply: null, suggest: {}, pressed: [], askedAt: g.now() });
  const node = nodeOf(g, talk);
  if (node.statements) talk.patience = node.patience ?? 4;
  grantReads(g, party, talk);
  if (node.onEnter) {
    applyEffects(g, party, talk.floor, node.onEnter);
  }
}

const currentReads = (node, page) => (node.statements ? node.statements[page].reads : node.reads) ?? {};

function grantReads(g, party, talk) {
  const reads = currentReads(nodeOf(g, talk), talk.page);
  for (const t of towniesAt(party, talk.loc)) {
    const r = reads[t.id];
    if (r?.clue) learn(g, party, t.id, r.clue);
    if (r?.item) giveItem(g, party, t.id, r.item);
  }
}

function mine(g, party, player) {
  const t = townieOf(party, player);
  const talk = party.talks[t.locationId];
  return { t, talk, node: talk ? nodeOf(g, talk) : null };
}

export const openChoices = (party, talk, node) => (node.choices ?? [])
  .map((c, i) => ({ ...c, i }))
  .filter((c) => passes(party, talk.floor, c.if) && !(c.once && party.once.includes(`${talk.id}:${talk.node}:${c.i}`)));

// A node that `asks` one townie waits for whoever is playing them, for as long as anybody may hold the floor.
// Nobody playing them, or they drop out, or they sit there too long: then anybody may move it on.
function askedOf(g, party, talk) {
  const id = nodeOf(g, talk).asks;
  if (!id || g.now() - talk.askedAt >= LIMITS.FLOOR_IDLE_MS) return null;
  return controllerOf(party, id)?.connected && party.townies[id].locationId === talk.loc ? id : null;
}

function takeFloor(g, talk, t) {
  if (talk.floor === t.id) return true;
  if (g.now() - talk.floorAt < LIMITS.FLOOR_IDLE_MS) return false;
  Object.assign(talk, { floor: t.id, floorAt: g.now() });
  return true;
}

export const talkHandlers = {
  [EV.TALK_CHOOSE](g, party, player, { index }) {
    const { t, talk, node } = mine(g, party, player);
    if (!talk || node.statements) return fail(ERR.WRONG_STATE);
    if (!takeFloor(g, talk, t)) return fail(ERR.NOT_FLOOR);
    const choice = openChoices(party, talk, node).find((c) => c.i === index);
    if (!choice) return fail(ERR.WRONG_STATE);
    talk.floorAt = g.now();
    if (choice.once) party.once.push(`${talk.id}:${talk.node}:${choice.i}`);
    const before = talk.node;
    applyEffects(g, party, t.id, choice.effects);
    if (party.talks[talk.loc] === talk && talk.node === before) go(g, party, talk, choice.next);
    return ok();
  },

  [EV.TALK_PAGE](g, party, player, { dir }) {
    const { t, talk, node } = mine(g, party, player);
    if (!talk || !node.statements) return fail(ERR.WRONG_STATE);
    if (!takeFloor(g, talk, t)) return fail(ERR.NOT_FLOOR);
    const n = node.statements.length;
    Object.assign(talk, { page: (talk.page + dir + n) % n, reply: null, floorAt: g.now() });
    grantReads(g, party, talk);
    return ok();
  },

  // Anyone may press. That is the point: the player who noticed something should be the one to speak.
  [EV.TALK_PRESS](g, party, player) {
    const { t, talk, node } = mine(g, party, player);
    if (!talk || !node.statements) return fail(ERR.WRONG_STATE);
    const st = node.statements[talk.page];
    talk.reply = { by: t.id, kind: 'press', text: st.press.text };
    if (!talk.pressed.includes(st.id)) {
      talk.pressed.push(st.id);
      applyEffects(g, party, t.id, st.press.effects);
    }
    return ok();
  },

  // Anyone may present, but only what they know: their own notes and pockets, or the shared board.
  [EV.TALK_PRESENT](g, party, player, { id }) {
    const { t, talk, node } = mine(g, party, player);
    if (!talk) return fail(ERR.WRONG_STATE);
    const pins = party.board.pins.map((p) => p.id);
    if (![...packOf(party, player).flatMap((x) => x.notes), ...pins, ...party.board.deductions, ...t.inventory].includes(id)) return fail(ERR.NO_ITEM);
    const slot = node.statements ? node.statements[talk.page] : node;
    const hit = (slot.present ?? []).find((p) => p.id === id);
    if (hit) {
      applyEffects(g, party, t.id, hit.effects);
      if (party.talks[talk.loc] === talk) go(g, party, talk, hit.next);
      return ok({ hit: true });
    }
    const wrong = node.wrong ?? g.content.game.defaults.wrong;
    talk.reply = { by: t.id, kind: 'wrong', text: wrong[(talk.patience + party.once.length) % wrong.length] };
    if (node.statements) {
      talk.patience -= 1;
      if (talk.patience <= 0) go(g, party, talk, node.onFail);
    }
    return ok({ hit: false });
  },

  [EV.TALK_FLOOR](g, party, player) {
    const { t, talk } = mine(g, party, player);
    if (!talk) return fail(ERR.WRONG_STATE);
    const asked = askedOf(g, party, talk);
    if (asked && asked !== t.id) return fail(ERR.NOT_FLOOR, `Give ${g.content.townies[asked].name.split(' ')[0]} a minute.`);
    Object.assign(talk, { floor: t.id, floorAt: g.now(), suggest: {} });
    return ok();
  },

  [EV.TALK_SUGGEST](g, party, player, { index }) {
    const { t, talk } = mine(g, party, player);
    if (!talk) return fail(ERR.WRONG_STATE);
    talk.suggest[t.id] = index;
    return ok();
  },

  [EV.TALK_LEAVE](g, party, player) {
    const { t, talk, node } = mine(g, party, player);
    if (!talk) return ok();
    if (node.mustFinish) return fail(ERR.LOCKED, 'Hear them out first.');
    if (talk.floor !== t.id) return fail(ERR.NOT_FLOOR);
    delete party.talks[talk.loc];
    return ok();
  },
};

// The floor never belongs to an empty chair, and nobody goes on talking to a person who has left (`while`).
export function tidyTalks(g, party) {
  for (const talk of Object.values(party.talks)) {
    if (!passes(party, talk.floor, g.content.talks[talk.id].while)) { delete party.talks[talk.loc]; continue; }
    const here = connected(party).filter((p) => p.townieId && party.townies[p.townieId].locationId === talk.loc);
    if (here.length === 0) delete party.talks[talk.loc];
    else {
      const asked = askedOf(g, party, talk);
      if (asked && talk.floor !== asked) Object.assign(talk, { floor: asked, floorAt: g.now(), suggest: {} });
      else if (!here.some((p) => p.townieId === talk.floor)) talk.floor = here[0].townieId;
    }
  }
}
