// Data-driven conditions used by every `if` in data/*.json. See docs/DATA_SCHEMAS.md.
// ctx = { flags, offers, act, notes, pinned, deductions, inventory, partyItems, townieId, holds, here }
export const CONDITION_KEYS = [
  'all', 'any', 'not', 'flag', 'clue', 'pinned', 'deduced', 'hasItem', 'partyHasItem',
  'townie', 'actAtLeast', 'held', 'here',
];

export function evaluate(cond, ctx) {
  if (cond === undefined || cond === null) return true;
  if (Array.isArray(cond)) return cond.every((c) => evaluate(c, ctx));
  return Object.entries(cond).every(([key, arg]) => check(key, arg, ctx));
}

function check(key, arg, ctx) {
  switch (key) {
    case 'all': return arg.every((c) => evaluate(c, ctx));
    case 'any': return arg.some((c) => evaluate(c, ctx));
    case 'not': return !evaluate(arg, ctx);
    case 'flag': return Boolean(ctx.flags?.[arg] || ctx.offers?.[arg]);
    case 'clue': return (ctx.notes ?? []).includes(arg) || (ctx.pinned ?? []).includes(arg);
    case 'pinned': return (ctx.pinned ?? []).includes(arg);
    case 'deduced': return (ctx.deductions ?? []).includes(arg);
    case 'hasItem': return (ctx.inventory ?? []).includes(arg);
    case 'partyHasItem': return (ctx.partyItems ?? []).includes(arg);
    case 'townie': return ctx.townieId === arg;
    case 'actAtLeast': return (ctx.act ?? 1) >= arg;
    case 'held': return (ctx.holds ?? []).includes(arg);
    case 'here': return (ctx.here ?? []).includes(arg);
    default: throw new Error(`Unknown condition key "${key}"`);
  }
}
